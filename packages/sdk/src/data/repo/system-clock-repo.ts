import type { EpochMs } from "../../domain/entity/game";
import type { ClockRepo } from "../../domain/repo/clock-repo";

export class SystemClockRepo implements ClockRepo {
  async now(): Promise<EpochMs> {
    return Date.now();
  }
}
