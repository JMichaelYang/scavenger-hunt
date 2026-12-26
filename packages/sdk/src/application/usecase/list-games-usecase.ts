import { toGameSummaryDto } from "../dto/game-summary-dto";
import type { GameSummaryDto } from "../dto/game-summary-dto";
import { succeed } from "../dto/result-dto";
import type { ResultDto } from "../dto/result-dto";
import type { GameRepo } from "../repo/game-repo";
import type { HuntRepo } from "../repo/hunt-repo";

export class ListGamesUseCase {
  private readonly huntRepo: HuntRepo;
  private readonly gameRepo: GameRepo;

  constructor(huntRepo: HuntRepo, gameRepo: GameRepo) {
    this.huntRepo = huntRepo;
    this.gameRepo = gameRepo;
  }

  async execute(): Promise<ResultDto<GameSummaryDto[], never>> {
    const games = await this.gameRepo.list();
    const summaries = await Promise.all(
      games.map(async (game) => toGameSummaryDto(await this.huntRepo.get(game.huntId), game)),
    );
    return succeed(summaries);
  }
}
