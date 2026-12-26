export function createTurns(maxAtOnce: number) {
  const waiting: (() => void)[] = [];
  let active = 0;

  return async function takeTurn<T>(call: () => Promise<T>, signal: AbortSignal): Promise<T | undefined> {
    if (active < maxAtOnce) active++;
    else await new Promise<void>((resolve) => waiting.push(resolve));

    try {
      return signal.aborted ? undefined : await call();
    } finally {
      const next = waiting.shift();
      if (next) next();
      else active--;
    }
  };
}
