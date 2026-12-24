import { hasStarted } from "../../domain/entity/game";
import type { ChangeGameEndRefusalDto } from "../dto/refusal-dto";
import type { ClockRepo } from "../repo/clock-repo";
import type { GameRepo } from "../repo/game-repo";
import { refuse, succeed } from "./util/result";
import type { Result } from "./util/result";

export async function changeGameEndUseCase(
  repos: { games: GameRepo; clock: ClockRepo },
  input: { gameId: string; endsAt?: number },
): Promise<Result<undefined, ChangeGameEndRefusalDto>> {
  const [game, now] = await Promise.all([repos.games.get(input.gameId), repos.clock.now()]);
  if (!game) return refuse("gameNotFound");
  if (!hasStarted(game, now)) return refuse("notStarted");

  const endsAt = input.endsAt ?? now;
  if (endsAt < now) return refuse("endInPast");

  await repos.games.save({ ...game, endsAt });
  return succeed(undefined);
}
