import { hasStarted } from "../../domain/entity/game";
import type { StartGameRefusalDto } from "../dto/refusal-dto";
import { refuse, succeed } from "../dto/result-dto";
import type { ResultDto } from "../dto/result-dto";
import type { ClockRepo } from "../repo/clock-repo";
import type { GameRepo } from "../repo/game-repo";

export class StartGameUseCase {
  private readonly gameRepo: GameRepo;
  private readonly clockRepo: ClockRepo;

  constructor(gameRepo: GameRepo, clockRepo: ClockRepo) {
    this.gameRepo = gameRepo;
    this.clockRepo = clockRepo;
  }

  async execute(input: { gameId: string; startsAt?: number }): Promise<ResultDto<undefined, StartGameRefusalDto>> {
    const [game, now] = await Promise.all([this.gameRepo.get(input.gameId), this.clockRepo.now()]);
    if (!game) return refuse("gameNotFound");
    if (hasStarted(game, now)) return refuse("alreadyStarted");

    const startsAt = input.startsAt ?? now;
    if (startsAt < now) return refuse("startInPast");

    await this.gameRepo.save({ ...game, startsAt });
    return succeed(undefined);
  }
}
