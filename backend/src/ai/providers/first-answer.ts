/**
 * Asks the candidates in order and returns the first good answer. The next one
 * starts when the previous fails, or when nobody answered within `hedgeMs` (the
 * slow one keeps running: whichever finishes first wins). Google's main model
 * was seen taking 20–60 s or answering 503 while its light model took 3 s.
 */
export function firstAnswer<T>(candidates: Array<() => Promise<T>>, hedgeMs: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    let next = 0;
    let running = 0;
    let settled = false;
    let timer: NodeJS.Timeout | undefined;

    const launch = () => {
      clearTimeout(timer);
      const run = candidates[next++];
      if (!run) return;
      running++;
      if (next < candidates.length) timer = setTimeout(launch, hedgeMs);
      run().then(
        (value) => {
          if (settled) return;
          settled = true;
          clearTimeout(timer);
          resolve(value);
        },
        (err: unknown) => {
          running--;
          if (settled) return;
          if (next < candidates.length) launch();
          else if (!running) {
            settled = true;
            reject(err instanceof Error ? err : new Error(String(err)));
          }
        },
      );
    };

    if (candidates.length) launch();
    else reject(new Error('No hay modelos configurados'));
  });
}
