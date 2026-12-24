import type { EpochMs, Game } from "../../../domain/entity/game";
import type { Hunt } from "../../../domain/entity/hunt";
import type { PlayEvent } from "../../../domain/entity/play-event";
import type { ClockRepo } from "../../repo/clock-repo";
import type { GameRepo } from "../../repo/game-repo";
import type { HuntRepo } from "../../repo/hunt-repo";
import type { PlayEventRepo } from "../../repo/play-event-repo";

export interface LoadedGame {
  hunt: Hunt;
  game: Game;
  events: PlayEvent[];
  now: EpochMs;
}

export async function loadGame(
  huntRepo: HuntRepo,
  gameRepo: GameRepo,
  playEventRepo: PlayEventRepo,
  clockRepo: ClockRepo,
  gameId: string,
): Promise<LoadedGame | undefined> {
  const [game, events, now] = await Promise.all([gameRepo.get(gameId), playEventRepo.list(gameId), clockRepo.now()]);
  if (!game) return undefined;
  return { hunt: await loadHunt(huntRepo, game), game, events, now };
}

export async function loadHunt(huntRepo: HuntRepo, game: Game): Promise<Hunt> {
  const hunt = await huntRepo.get(game.huntId);
  if (!hunt) throw new Error(`Game "${game.id}" uses hunt "${game.huntId}", which does not exist.`);
  return hunt;
}
