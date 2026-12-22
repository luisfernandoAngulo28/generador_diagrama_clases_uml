import { describe, expect, it, vi } from 'vitest';
import { firstAnswer } from './first-answer.js';

const after = <T>(ms: number, value: T) => () => new Promise<T>((r) => setTimeout(() => r(value), ms));
const fails = (msg: string) => () => Promise.reject(new Error(msg));

describe('firstAnswer', () => {
  it('does not call the second model when the first answers in time', async () => {
    const second = vi.fn(after(0, 'lite'));
    expect(await firstAnswer([after(5, 'main'), second], 100)).toBe('main');
    await new Promise((r) => setTimeout(r, 120));
    expect(second).not.toHaveBeenCalled();
  });

  it('jumps to the next one at once when the first fails (503)', async () => {
    const started = Date.now();
    expect(await firstAnswer([fails('503'), after(5, 'lite')], 5_000)).toBe('lite');
    expect(Date.now() - started).toBeLessThan(1_000);
  });

  it('uses the light model when the main one is slow', async () => {
    expect(await firstAnswer([after(400, 'main'), after(5, 'lite')], 20)).toBe('lite');
  });

  it('still waits for the slow one when the light one fails', async () => {
    expect(await firstAnswer([after(80, 'main'), fails('503')], 20)).toBe('main');
  });

  it('fails only when all fail', async () => {
    await expect(firstAnswer([fails('a'), fails('b')], 20)).rejects.toThrow('b');
  });
});
