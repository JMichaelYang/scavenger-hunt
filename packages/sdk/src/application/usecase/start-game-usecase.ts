import { hasStarted } from "../../domain/entity/game";
import type { EpochMs, Game } from "../../domain/entity/game";
import type { ClockRepo } from "../repo/clock-repo";
import type { GameRepo } from "../repo/game-repo";
import { refuse, succeed } from "./util/result";
import type { Result } from "./util/result";

export async function startGameUseCase(
  repos: { games: GameRepo; clock: ClockRepo },
  input: { gameId: string; startsAt?: EpochMs },
): Promise<Result<Game, "gameNotFound" | "alreadyStarted" | "startInPast">> {
  const [game, now] = await Promise.all([repos.games.get(input.gameId), repos.clock.now()]);
  if (!game) return refuse("gameNotFound");
  if (hasStarted(game, now)) return refuse("alreadyStarted");

  const startsAt = input.startsAt ?? now;
  if (startsAt < now) return refuse("startInPast");

  const started: Game = { ...game, startsAt };
  await repos.games.save(started);
  return succeed(started);
}
