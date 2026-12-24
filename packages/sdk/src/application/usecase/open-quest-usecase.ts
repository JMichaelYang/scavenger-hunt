import { isRunning } from "../../domain/entity/game";
import { loadGame } from "./util/load-game";
import type { GameRepos } from "./util/load-game";
import { refuse, succeed } from "./util/result";
import type { Result } from "./util/result";
import { calculateTeamProgress } from "./util/team-progress";

export async function openQuestUseCase(
  repos: GameRepos,
  input: { eventId: string; gameId: string; teamId: string; questId: string },
): Promise<
  Result<undefined, "gameNotFound" | "teamNotFound" | "questNotFound" | "gameNotRunning" | "questAlreadyOpen">
> {
  const { eventId, gameId, teamId, questId } = input;
  const loaded = await loadGame(repos, gameId);
  if (!loaded) return refuse("gameNotFound");
  const { hunt, game, events, now } = loaded;
  if (events.some((event) => event.id === eventId)) return succeed(undefined);

  const team = game.teams.find(({ id }) => id === teamId);
  if (!team) return refuse("teamNotFound");
  if (!hunt.quests.some(({ id }) => id === questId)) return refuse("questNotFound");
  if (!isRunning(hunt, game, now)) return refuse("gameNotRunning");

  const { openQuests } = calculateTeamProgress(hunt, game, team, events, now);
  if (openQuests.some(({ quest }) => quest.id === questId)) return refuse("questAlreadyOpen");

  await repos.events.add({ type: "questOpened", id: eventId, gameId, teamId, questId, at: now });
  return succeed(undefined);
}
