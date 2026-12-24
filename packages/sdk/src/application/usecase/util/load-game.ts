import type { EpochMs, Game } from "../../../domain/entity/game";
import type { Hunt } from "../../../domain/entity/hunt";
import type { PlayEvent } from "../../../domain/entity/play-event";
import type { ClockRepo } from "../../repo/clock-repo";
import type { GameRepo } from "../../repo/game-repo";
import type { HuntRepo } from "../../repo/hunt-repo";
import type { PlayEventRepo } from "../../repo/play-event-repo";

export interface GameRepos {
  hunts: HuntRepo;
  games: GameRepo;
  events: PlayEventRepo;
  clock: ClockRepo;
}

export interface LoadedGame {
  hunt: Hunt;
  game: Game;
  events: PlayEvent[];
  now: EpochMs;
}

export async function loadGame(repos: GameRepos, gameId: string): Promise<LoadedGame | undefined> {
  const [game, events, now] = await Promise.all([
    repos.games.get(gameId),
    repos.events.list(gameId),
    repos.clock.now(),
  ]);
  if (!game) return undefined;
  return { hunt: await loadHunt(repos.hunts, game), game, events, now };
}

export async function loadHunt(hunts: HuntRepo, game: Game): Promise<Hunt> {
  const hunt = await hunts.get(game.huntId);
  if (!hunt) throw new Error(`Game "${game.id}" uses hunt "${game.huntId}", which does not exist.`);
  return hunt;
}
