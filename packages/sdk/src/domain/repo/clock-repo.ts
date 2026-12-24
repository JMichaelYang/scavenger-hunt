import type { EpochMs } from "../entity/game";

export interface ClockRepo {
  now(): Promise<EpochMs>;
}
