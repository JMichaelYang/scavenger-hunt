import { toHuntSummaryDto } from "../dto/hunt-summary-dto";
import type { HuntSummaryDto } from "../dto/hunt-summary-dto";
import { succeed } from "../dto/result-dto";
import type { ResultDto } from "../dto/result-dto";
import type { HuntRepo } from "../repo/hunt-repo";

export class ListHuntsUseCase {
  private readonly huntRepo: HuntRepo;

  constructor(huntRepo: HuntRepo) {
    this.huntRepo = huntRepo;
  }

  async execute(): Promise<ResultDto<HuntSummaryDto[], never>> {
    const hunts = await this.huntRepo.list();
    return succeed(hunts.map(toHuntSummaryDto));
  }
}
