import type { Result } from "../../domain/usecase/util/result";

export type ResultDto<T, Reason extends string> = { ok: true; value: T } | { ok: false; reason: Reason };

export function toResultDto<T, Dto, Reason extends string>(
  result: Result<T, Reason>,
  toValueDto: (value: T) => Dto,
): ResultDto<Dto, Reason> {
  return result.ok ? { ok: true, value: toValueDto(result.value) } : { ok: false, reason: result.reason };
}
