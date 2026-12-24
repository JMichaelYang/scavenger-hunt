import { hasStarted } from "../../domain/entity/game";
import type { ChangeGameEndRefusalDto } from "../dto/refusal-dto";
import { refuse, succeed } from "../dto/result-dto";
import type { ResultDto } from "../dto/result-dto";
import type { ClockRepo } from "../repo/clock-repo";
import type { GameRepo } from "../repo/game-repo";

export class ChangeGameEndUseCase {
  private readonly repos: { games: GameRepo; clock: ClockRepo };

  constructor(repos: { games: GameRepo; clock: ClockRepo }) {
    this.repos = repos;
  }

  async execute(input: { gameId: string; endsAt?: number }): Promise<ResultDto<undefined, ChangeGameEndRefusalDto>> {
    const [game, now] = await Promise.all([this.repos.games.get(input.gameId), this.repos.clock.now()]);
    if (!game) return refuse("gameNotFound");
    if (!hasStarted(game, now)) return refuse("notStarted");

    const endsAt = input.endsAt ?? now;
    if (endsAt < now) return refuse("endInPast");

    await this.repos.games.save({ ...game, endsAt });
    return succeed(undefined);
  }
}
