import type { GetTeamRefusalDto } from "../dto/refusal-dto";
import { refuse, succeed } from "../dto/result-dto";
import type { ResultDto } from "../dto/result-dto";
import { toTeamDetailsDto } from "../dto/team-details-dto";
import type { TeamDetailsDto } from "../dto/team-details-dto";
import type { GameRepo } from "../repo/game-repo";
import type { HuntRepo } from "../repo/hunt-repo";
import { loadHunt } from "./util/load-game";

export async function getTeamUseCase(
  repos: { hunts: HuntRepo; games: GameRepo },
  input: { gameId: string; teamId: string },
): Promise<ResultDto<TeamDetailsDto, GetTeamRefusalDto>> {
  const game = await repos.games.get(input.gameId);
  if (!game) return refuse("gameNotFound");
  const team = game.teams.find(({ id }) => id === input.teamId);
  if (!team) return refuse("teamNotFound");

  const hunt = await loadHunt(repos.hunts, game);
  return succeed(toTeamDetailsDto(hunt, game, team));
}
