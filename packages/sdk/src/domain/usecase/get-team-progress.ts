import { loadGame } from "./load-game";
import type { GameRepos } from "./load-game";
import { refuse, succeed } from "./result";
import type { Result } from "./result";
import { calculateTeamProgress } from "./team-progress";
import type { TeamProgress } from "./team-progress";

export async function getTeamProgress(
  repos: GameRepos,
  input: { gameId: string; teamId: string },
): Promise<Result<TeamProgress, "gameNotFound" | "teamNotFound">> {
  const loaded = await loadGame(repos, input.gameId);
  if (!loaded) return refuse("gameNotFound");
  const { hunt, game, events, now } = loaded;
  const team = game.teams.find(({ id }) => id === input.teamId);
  if (!team) return refuse("teamNotFound");
  return succeed(calculateTeamProgress(hunt, game, team, events, now));
}
