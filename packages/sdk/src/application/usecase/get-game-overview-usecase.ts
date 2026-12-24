import { toGameOverviewDto, toTeamOverviewDto } from "../dto/game-overview-dto";
import type { GameOverviewDto } from "../dto/game-overview-dto";
import type { GetGameOverviewRefusalDto } from "../dto/refusal-dto";
import { refuse, succeed } from "../dto/result-dto";
import type { ResultDto } from "../dto/result-dto";
import { loadGame } from "./util/load-game";
import type { GameRepos } from "./util/load-game";
import { calculateTeamProgress } from "./util/team-progress";

export async function getGameOverviewUseCase(
  repos: GameRepos,
  input: { gameId: string },
): Promise<ResultDto<GameOverviewDto, GetGameOverviewRefusalDto>> {
  const loaded = await loadGame(repos, input.gameId);
  if (!loaded) return refuse("gameNotFound");
  const { hunt, game, events, now } = loaded;
  const teams = game.teams.map((team) =>
    toTeamOverviewDto(team, calculateTeamProgress(hunt, game, team, events, now)),
  );
  return succeed(toGameOverviewDto(hunt, game, teams));
}
