import type { EpochMs } from "../../domain/entity/game";

export interface ClockRepo {
  now(): Promise<EpochMs>;
}
