import { hasStarted } from "../../domain/entity/game";
import type { ChangeGameEndRefusalDto } from "../dto/refusal-dto";
import { refuse, succeed } from "../dto/result-dto";
import type { ResultDto } from "../dto/result-dto";
import type { ClockRepo } from "../repo/clock-repo";
import type { GameRepo } from "../repo/game-repo";

export class ChangeGameEndUseCase {
  private readonly gameRepo: GameRepo;
  private readonly clockRepo: ClockRepo;

  constructor(gameRepo: GameRepo, clockRepo: ClockRepo) {
    this.gameRepo = gameRepo;
    this.clockRepo = clockRepo;
  }

  async execute(input: { gameId: string; endsAt?: number }): Promise<ResultDto<undefined, ChangeGameEndRefusalDto>> {
    const [game, now] = await Promise.all([this.gameRepo.get(input.gameId), this.clockRepo.now()]);
    if (!game) return refuse("gameNotFound");
    if (!hasStarted(game, now)) return refuse("notStarted");

    const endsAt = input.endsAt ?? now;
    if (endsAt < now) return refuse("endInPast");

    await this.gameRepo.save({ ...game, endsAt });
    return succeed(undefined);
  }
}
