import type { Game, Team } from "../../domain/entity/game";
import { loadGame } from "./util/load-game";
import type { GameRepos } from "./util/load-game";
import { refuse, succeed } from "./util/result";
import type { Result } from "./util/result";
import { calculateTeamProgress } from "./util/team-progress";
import type { TeamProgress } from "./util/team-progress";

export interface GameOverview {
  game: Game;
  teams: { team: Team; progress: TeamProgress }[];
}

export async function getGameOverviewUseCase(
  repos: GameRepos,
  input: { gameId: string },
): Promise<Result<GameOverview, "gameNotFound">> {
  const loaded = await loadGame(repos, input.gameId);
  if (!loaded) return refuse("gameNotFound");
  const { hunt, game, events, now } = loaded;
  return succeed({
    game,
    teams: game.teams.map((team) => ({ team, progress: calculateTeamProgress(hunt, game, team, events, now) })),
  });
}
