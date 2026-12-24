import type { CreateGameRefusalDto, InvalidSetupDto } from "./refusal-dto";

export type ResultDto<T, Reason extends string> = { ok: true; value: T } | { ok: false; reason: Reason };

export type CreateGameResultDto = ResultDto<undefined, CreateGameRefusalDto> | InvalidSetupDto;
