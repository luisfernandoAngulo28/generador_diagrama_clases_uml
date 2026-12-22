import { describe, expect, it, vi } from 'vitest';
import { HybridAiProvider, type HybridOptions } from './hybrid.provider.js';
import type { AiCallOptions, AiProvider, AiProviderId } from './ai-provider.interface.js';
import type { UmlModel } from '../../diagrams/uml.types.js';

const MODEL: UmlModel = { classes: [], relations: [] };
const OPTS: HybridOptions = {
  mode: 'hybrid',
  order: 'local-first',
  localTimeoutMs: 50,
  localFallbackTimeoutMs: 80,
  retryAfterMs: 30_000,
};
const CLOUD_FIRST: HybridOptions = { ...OPTS, order: 'cloud-first' };

function fakeProvider(
  id: AiProviderId,
  behavior: (options?: AiCallOptions) => Promise<string>,
): AiProvider & { calls: number } {
  const p = {
    id,
    calls: 0,
    async editDiagram(_m: string, _model: UmlModel, options?: AiCallOptions) {
      p.calls++;
      return { reply: await behavior(options), operations: [] };
    },
    async interpretDiagramPhoto() {
      p.calls++;
      await behavior();
      return MODEL;
    },
  };
  return p;
}

const ok = (text: string) => () => Promise.resolve(text);
const fail = (msg: string) => () => Promise.reject(new Error(msg));
/** Never resolves until aborted, like a model that is still thinking. */
const hang = (options?: AiCallOptions) =>
  new Promise<string>((_, reject) =>
    options?.signal?.addEventListener('abort', () => reject(new Error('aborted'))),
  );

describe('HybridAiProvider — cloud-first (default)', () => {
  it('answers with Gemini and never wakes the local model', async () => {
    const local = fakeProvider('OLLAMA_LOCAL', ok('local'));
    const cloud = fakeProvider('GEMINI_CLOUD', ok('cloud'));
    const engine = new HybridAiProvider({ provider: local }, { provider: cloud }, CLOUD_FIRST);

    const result = await engine.editDiagram('hola', MODEL);
    expect(result).toMatchObject({ reply: 'cloud', providerUsed: 'GEMINI_CLOUD' });
    expect(local.calls).toBe(0);
  });

  it('falls back to Ollama without internet and skips Gemini while it is down', async () => {
    let now = 1_000;
    const local = fakeProvider('OLLAMA_LOCAL', ok('local'));
    const cloud = fakeProvider('GEMINI_CLOUD', fail('fetch failed: getaddrinfo ENOTFOUND'));
    const engine = new HybridAiProvider({ provider: local }, { provider: cloud }, CLOUD_FIRST, () => now);

    expect(await engine.editDiagram('1', MODEL)).toMatchObject({ providerUsed: 'OLLAMA_LOCAL' });
    await engine.editDiagram('2', MODEL);
    expect(cloud.calls).toBe(1);

    now += 30_001; // internet may be back: Gemini is tried again
    await engine.editDiagram('3', MODEL);
    expect(cloud.calls).toBe(2);
  });

  it('gives the local fallback its own, longer timeout', async () => {
    const local = fakeProvider('OLLAMA_LOCAL', hang);
    const cloud = fakeProvider('GEMINI_CLOUD', fail('offline'));
    const engine = new HybridAiProvider({ provider: local }, { provider: cloud }, CLOUD_FIRST);

    const started = Date.now();
    await expect(engine.editDiagram('hola', MODEL)).rejects.toThrow(/Ningún proveedor/);
    expect(Date.now() - started).toBeGreaterThanOrEqual(75);
  });

  it('uses Ollama alone when no Gemini key is configured', async () => {
    const local = fakeProvider('OLLAMA_LOCAL', ok('local'));
    const cloud = fakeProvider('GEMINI_CLOUD', ok('cloud'));
    const engine = new HybridAiProvider(
      { provider: local },
      { provider: cloud, isAvailable: () => false },
      CLOUD_FIRST,
    );

    expect(await engine.editDiagram('hola', MODEL)).toMatchObject({ providerUsed: 'OLLAMA_LOCAL' });
    expect(cloud.calls).toBe(0);
  });
});

describe('HybridAiProvider — local-first (demo)', () => {
  it('answers with the local model when it responds in time', async () => {
    const local = fakeProvider('OLLAMA_LOCAL', ok('local'));
    const cloud = fakeProvider('GEMINI_CLOUD', ok('cloud'));
    const engine = new HybridAiProvider({ provider: local }, { provider: cloud }, OPTS);

    const result = await engine.editDiagram('hola', MODEL);
    expect(result).toMatchObject({ reply: 'local', providerUsed: 'OLLAMA_LOCAL' });
    expect(cloud.calls).toBe(0);
  });

  it('falls back to the cloud when the local model times out, and aborts it', async () => {
    let aborted = false;
    const local = fakeProvider('OLLAMA_LOCAL', (o) => {
      o?.signal?.addEventListener('abort', () => (aborted = true));
      return hang(o);
    });
    const cloud = fakeProvider('GEMINI_CLOUD', ok('cloud'));
    const engine = new HybridAiProvider({ provider: local }, { provider: cloud }, OPTS);

    const result = await engine.editDiagram('hola', MODEL);
    expect(result).toMatchObject({ reply: 'cloud', providerUsed: 'GEMINI_CLOUD' });
    expect(aborted).toBe(true);

    // A timeout does not open the breaker: the next question tries local again.
    await engine.editDiagram('otra', MODEL);
    expect(local.calls).toBe(2);
  });

  it('skips a local engine that is down until the retry window passes', async () => {
    let now = 1_000;
    const local = fakeProvider('OLLAMA_LOCAL', fail('ECONNREFUSED'));
    const cloud = fakeProvider('GEMINI_CLOUD', ok('cloud'));
    const engine = new HybridAiProvider({ provider: local }, { provider: cloud }, OPTS, () => now);

    await engine.editDiagram('1', MODEL);
    await engine.editDiagram('2', MODEL);
    expect(local.calls).toBe(1);
    expect(cloud.calls).toBe(2);

    now += 30_001;
    await engine.editDiagram('3', MODEL);
    expect(local.calls).toBe(2);
  });

  it('does not try the cloud when it is not configured', async () => {
    const local = fakeProvider('OLLAMA_LOCAL', fail('model not found'));
    const cloud = fakeProvider('GEMINI_CLOUD', ok('cloud'));
    const engine = new HybridAiProvider(
      { provider: local },
      { provider: cloud, isAvailable: () => false },
      OPTS,
    );

    await expect(engine.editDiagram('hola', MODEL)).rejects.toThrow(/Ningún proveedor/);
    expect(cloud.calls).toBe(0);
  });

  it('respects a forced single provider and gives it no timeout', async () => {
    vi.useFakeTimers();
    try {
      const local = fakeProvider(
        'OLLAMA_LOCAL',
        () => new Promise((resolve) => setTimeout(() => resolve('lento'), 10_000)),
      );
      const cloud = fakeProvider('GEMINI_CLOUD', ok('cloud'));
      const engine = new HybridAiProvider(
        { provider: local },
        { provider: cloud },
        { ...OPTS, mode: 'ollama' },
      );

      const pending = engine.editDiagram('hola', MODEL);
      await vi.advanceTimersByTimeAsync(10_000);
      await expect(pending).resolves.toMatchObject({ reply: 'lento', providerUsed: 'OLLAMA_LOCAL' });
      expect(cloud.calls).toBe(0);
    } finally {
      vi.useRealTimers();
    }
  });

  it('reads photos cloud-first and falls back to local', async () => {
    const local = fakeProvider('OLLAMA_LOCAL', ok('local'));
    const cloud = fakeProvider('GEMINI_CLOUD', fail('503'));
    const engine = new HybridAiProvider({ provider: local }, { provider: cloud }, OPTS);

    const result = await engine.interpretDiagramPhoto('b64', 'image/png');
    expect(result.providerUsed).toBe('OLLAMA_LOCAL');
    expect(cloud.calls).toBe(1);
  });
});

describe('HybridAiProvider — pedidos pesados (proyecto completo)', () => {
  it('tries the cloud first even in local-first, and never wakes the local model if it answers', async () => {
    const local = fakeProvider('OLLAMA_LOCAL', ok('local'));
    const cloud = fakeProvider('GEMINI_CLOUD', ok('nube'));
    const engine = new HybridAiProvider({ provider: local }, { provider: cloud }, OPTS);
    const result = await engine.editDiagram('crea un sistema', MODEL, { heavy: true });
    expect(result.providerUsed).toBe('GEMINI_CLOUD');
    expect(local.calls).toBe(0);
  });

  it('falls back to the local model without the normal short timeout when there is no cloud', async () => {
    const slow = () => new Promise<string>((resolve) => setTimeout(() => resolve('local'), 120));
    const local = fakeProvider('OLLAMA_LOCAL', slow);
    const cloud = fakeProvider('GEMINI_CLOUD', fail('sin internet'));
    // 120 ms is longer than both normal limits of OPTS (50 and 80 ms).
    const engine = new HybridAiProvider({ provider: local }, { provider: cloud }, OPTS);
    const result = await engine.editDiagram('crea un sistema', MODEL, { heavy: true });
    expect(result.providerUsed).toBe('OLLAMA_LOCAL');
  });
});

describe('HybridAiProvider — pregunta con imagen en el chat', () => {
  const IMAGE = { data: 'iVBORw0KGgo=', mediaType: 'image/png' as const };

  it('la lee Gemini aunque la IA local vaya primero', async () => {
    const local = fakeProvider('OLLAMA_LOCAL', ok('local'));
    const cloud = fakeProvider('GEMINI_CLOUD', ok('cloud'));
    const engine = new HybridAiProvider({ provider: local }, { provider: cloud }, OPTS);

    const result = await engine.editDiagram('transcríbela', MODEL, { image: IMAGE });
    expect(result).toMatchObject({ reply: 'cloud', providerUsed: 'GEMINI_CLOUD' });
    expect(local.calls).toBe(0);
  });

  it('no cae al modelo local, que ignoraría la imagen', async () => {
    const local = fakeProvider('OLLAMA_LOCAL', ok('local'));
    const cloud = fakeProvider('GEMINI_CLOUD', fail('503'));
    const engine = new HybridAiProvider({ provider: local }, { provider: cloud }, OPTS);

    await expect(engine.editDiagram('transcríbela', MODEL, { image: IMAGE })).rejects.toThrow();
    expect(local.calls).toBe(0);
  });

  it('sin Gemini configurado avisa en vez de responder sin ver la imagen', async () => {
    const local = fakeProvider('OLLAMA_LOCAL', ok('local'));
    const cloud = fakeProvider('GEMINI_CLOUD', ok('cloud'));
    const engine = new HybridAiProvider(
      { provider: local },
      { provider: cloud, isAvailable: () => false },
      OPTS,
    );

    await expect(engine.editDiagram('transcríbela', MODEL, { image: IMAGE })).rejects.toThrow(/Gemini/);
    expect(local.calls).toBe(0);
  });
});

describe('HybridAiProvider — respuesta local insuficiente', () => {
  const isGoodEnough = (r: { reply: string }) => r.reply !== 'local';

  it('asks the cloud when the local answer did not do the job', async () => {
    const engine = new HybridAiProvider({ provider: fakeProvider('OLLAMA_LOCAL', ok('local')) }, { provider: fakeProvider('GEMINI_CLOUD', ok('cloud')) }, OPTS);
    expect(await engine.editDiagram('agrega', MODEL, { isGoodEnough })).toMatchObject({ reply: 'cloud', localGaveUp: true });
  });

  it('keeps the local answer without internet', async () => {
    const engine = new HybridAiProvider({ provider: fakeProvider('OLLAMA_LOCAL', ok('local')) }, { provider: fakeProvider('GEMINI_CLOUD', fail('offline')) }, OPTS);
    expect(await engine.editDiagram('agrega', MODEL, { isGoodEnough })).toMatchObject({ reply: 'local', providerUsed: 'OLLAMA_LOCAL' });
  });

  it('goes to the cloud first when the message depends on the conversation', async () => {
    const local = fakeProvider('OLLAMA_LOCAL', ok('local'));
    const engine = new HybridAiProvider({ provider: local }, { provider: fakeProvider('GEMINI_CLOUD', ok('cloud')) }, OPTS);
    expect(await engine.editDiagram('hazlo', MODEL, { preferCloud: true })).toMatchObject({ reply: 'cloud' });
    expect(local.calls).toBe(0);
  });
});
