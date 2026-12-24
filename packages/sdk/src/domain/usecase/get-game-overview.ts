import type { Game, Team } from "../entity/game";
import { loadGame } from "./load-game";
import type { GameRepos } from "./load-game";
import { refuse, succeed } from "./result";
import type { Result } from "./result";
import { calculateTeamProgress } from "./team-progress";
import type { TeamProgress } from "./team-progress";

export interface GameOverview {
  game: Game;
  teams: { team: Team; progress: TeamProgress }[];
}

export async function getGameOverview(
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
