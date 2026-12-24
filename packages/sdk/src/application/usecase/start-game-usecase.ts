import { hasStarted } from "../../domain/entity/game";
import type { StartGameRefusalDto } from "../dto/refusal-dto";
import { refuse, succeed } from "../dto/result-dto";
import type { ResultDto } from "../dto/result-dto";
import type { ClockRepo } from "../repo/clock-repo";
import type { GameRepo } from "../repo/game-repo";

export class StartGameUseCase {
  private readonly repos: { games: GameRepo; clock: ClockRepo };

  constructor(repos: { games: GameRepo; clock: ClockRepo }) {
    this.repos = repos;
  }

  async execute(input: { gameId: string; startsAt?: number }): Promise<ResultDto<undefined, StartGameRefusalDto>> {
    const [game, now] = await Promise.all([this.repos.games.get(input.gameId), this.repos.clock.now()]);
    if (!game) return refuse("gameNotFound");
    if (hasStarted(game, now)) return refuse("alreadyStarted");

    const startsAt = input.startsAt ?? now;
    if (startsAt < now) return refuse("startInPast");

    await this.repos.games.save({ ...game, startsAt });
    return succeed(undefined);
  }
}
