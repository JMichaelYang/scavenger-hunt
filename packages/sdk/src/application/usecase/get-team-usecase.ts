import { getEndsAt } from "../../domain/entity/game";
import type { EpochMs, Player } from "../../domain/entity/game";
import type { GameRepo } from "../repo/game-repo";
import type { HuntRepo } from "../repo/hunt-repo";
import { loadHunt } from "./util/load-game";
import { refuse, succeed } from "./util/result";
import type { Result } from "./util/result";

export interface TeamDetails {
  id: string;
  name: string;
  players: Player[];
  huntName: string;
  startsAt?: EpochMs;
  endsAt?: EpochMs;
}

export async function getTeamUseCase(
  repos: { hunts: HuntRepo; games: GameRepo },
  input: { gameId: string; teamId: string },
): Promise<Result<TeamDetails, "gameNotFound" | "teamNotFound">> {
  const game = await repos.games.get(input.gameId);
  if (!game) return refuse("gameNotFound");
  const team = game.teams.find(({ id }) => id === input.teamId);
  if (!team) return refuse("teamNotFound");

  const hunt = await loadHunt(repos.hunts, game);
  return succeed({
    id: team.id,
    name: team.name,
    players: team.players,
    huntName: hunt.name,
    startsAt: game.startsAt,
    endsAt: getEndsAt(hunt, game),
  });
}
