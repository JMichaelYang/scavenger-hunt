export type ResultDto<T, Reason extends string> = { ok: true; value: T } | { ok: false; reason: Reason };

export function succeed<T>(value: T): { ok: true; value: T } {
  return { ok: true, value };
}

export function refuse<Reason extends string>(reason: Reason): { ok: false; reason: Reason } {
  return { ok: false, reason };
}
