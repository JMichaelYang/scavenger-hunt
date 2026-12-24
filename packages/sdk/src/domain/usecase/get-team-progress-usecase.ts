import { loadGame } from "./util/load-game";
import type { GameRepos } from "./util/load-game";
import { refuse, succeed } from "./util/result";
import type { Result } from "./util/result";
import { calculateTeamProgress } from "./util/team-progress";
import type { TeamProgress } from "./util/team-progress";

export async function getTeamProgressUseCase(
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
