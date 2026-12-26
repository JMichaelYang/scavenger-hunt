const MAX_AT_ONCE = 4;

const waiting: (() => void)[] = [];
let active = 0;

export async function takeTurn<T>(call: () => Promise<T>, signal: AbortSignal): Promise<T | undefined> {
  if (active < MAX_AT_ONCE) active++;
  else await new Promise<void>((resolve) => waiting.push(resolve));

  try {
    return signal.aborted ? undefined : await call();
  } finally {
    const next = waiting.shift();
    if (next) next();
    else active--;
  }
}
