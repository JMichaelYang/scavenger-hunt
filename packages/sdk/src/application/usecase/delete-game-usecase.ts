import { isRunning } from "../../domain/entity/game";
import type { DeleteGameRefusalDto } from "../dto/refusal-dto";
import { refuse, succeed } from "../dto/result-dto";
import type { ResultDto } from "../dto/result-dto";
import type { ClockRepo } from "../repo/clock-repo";
import type { GameRepo } from "../repo/game-repo";
import type { HuntRepo } from "../repo/hunt-repo";
import type { MediaRepo } from "../repo/media-repo";
import type { PlayEventRepo } from "../repo/play-event-repo";

export class DeleteGameUseCase {
  private readonly huntRepo: HuntRepo;
  private readonly gameRepo: GameRepo;
  private readonly playEventRepo: PlayEventRepo;
  private readonly mediaRepo: MediaRepo;
  private readonly clockRepo: ClockRepo;

  constructor(
    huntRepo: HuntRepo,
    gameRepo: GameRepo,
    playEventRepo: PlayEventRepo,
    mediaRepo: MediaRepo,
    clockRepo: ClockRepo,
  ) {
    this.huntRepo = huntRepo;
    this.gameRepo = gameRepo;
    this.playEventRepo = playEventRepo;
    this.mediaRepo = mediaRepo;
    this.clockRepo = clockRepo;
  }

  async execute(input: { gameId: string }): Promise<ResultDto<undefined, DeleteGameRefusalDto>> {
    const { gameId } = input;
    const [game, now] = await Promise.all([this.gameRepo.get(gameId), this.clockRepo.now()]);
    if (!game) return refuse("gameNotFound");
    const hunt = await this.huntRepo.get(game.huntId);
    if (hunt && isRunning(hunt, game, now)) return refuse("gameRunning");

    await this.mediaRepo.deleteAll(gameId);
    await this.playEventRepo.deleteAll(gameId);
    await this.gameRepo.delete(gameId);
    return succeed(undefined);
  }
}
