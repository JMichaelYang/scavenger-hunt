import { hasStarted } from "../../domain/entity/game";
import type { ChangeGameEndRefusalDto } from "../dto/refusal-dto";
import { refuse, succeed } from "../dto/result-dto";
import type { ResultDto } from "../dto/result-dto";
import type { ClockRepo } from "../repo/clock-repo";
import type { GameRepo } from "../repo/game-repo";

export async function changeGameEndUseCase(
  repos: { games: GameRepo; clock: ClockRepo },
  input: { gameId: string; endsAt?: number },
): Promise<ResultDto<undefined, ChangeGameEndRefusalDto>> {
  const [game, now] = await Promise.all([repos.games.get(input.gameId), repos.clock.now()]);
  if (!game) return refuse("gameNotFound");
  if (!hasStarted(game, now)) return refuse("notStarted");

  const endsAt = input.endsAt ?? now;
  if (endsAt < now) return refuse("endInPast");

  await repos.games.save({ ...game, endsAt });
  return succeed(undefined);
}
