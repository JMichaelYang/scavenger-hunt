import { hasStarted } from "../../domain/entity/game";
import type { StartGameRefusalDto } from "../dto/refusal-dto";
import { refuse, succeed } from "../dto/result-dto";
import type { ResultDto } from "../dto/result-dto";
import type { ClockRepo } from "../repo/clock-repo";
import type { GameRepo } from "../repo/game-repo";

export async function startGameUseCase(
  repos: { games: GameRepo; clock: ClockRepo },
  input: { gameId: string; startsAt?: number },
): Promise<ResultDto<undefined, StartGameRefusalDto>> {
  const [game, now] = await Promise.all([repos.games.get(input.gameId), repos.clock.now()]);
  if (!game) return refuse("gameNotFound");
  if (hasStarted(game, now)) return refuse("alreadyStarted");

  const startsAt = input.startsAt ?? now;
  if (startsAt < now) return refuse("startInPast");

  await repos.games.save({ ...game, startsAt });
  return succeed(undefined);
}
