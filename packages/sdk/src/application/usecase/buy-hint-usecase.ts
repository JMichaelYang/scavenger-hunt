import { isRunning } from "../../domain/entity/game";
import type { Hint } from "../../domain/entity/hunt";
import { loadGame } from "./util/load-game";
import type { GameRepos } from "./util/load-game";
import { refuse, succeed } from "./util/result";
import type { Result } from "./util/result";
import { calculateTeamProgress } from "./util/team-progress";

export type BuyHintRefusal =
  | "gameNotFound"
  | "teamNotFound"
  | "playerNotFound"
  | "gameNotRunning"
  | "questNotOpen"
  | "questAlreadyPassed"
  | "hintNotNext"
  | "hintNotForSale";

export async function buyHintUseCase(
  repos: GameRepos,
  input: { eventId: string; gameId: string; teamId: string; playerId: string; questId: string; hintId: string },
): Promise<Result<Hint, BuyHintRefusal>> {
  const { eventId, gameId, teamId, playerId, questId, hintId } = input;
  const loaded = await loadGame(repos, gameId);
  if (!loaded) return refuse("gameNotFound");
  const { hunt, game, events, now } = loaded;

  const team = game.teams.find(({ id }) => id === teamId);
  if (!team) return refuse("teamNotFound");
  if (!team.players.some(({ id }) => id === playerId)) return refuse("playerNotFound");

  const { openQuests, submissions } = calculateTeamProgress(hunt, game, team, events, now);
  const open = openQuests.find(({ quest }) => quest.id === questId);
  const alreadyOpen = open?.openHints.find(({ id }) => id === hintId);
  if (alreadyOpen) return succeed(alreadyOpen);

  if (!isRunning(hunt, game, now)) return refuse("gameNotRunning");
  if (!open) return refuse("questNotOpen");
  if (submissions.some((submission) => submission.questId === questId && submission.status === "accepted")) {
    return refuse("questAlreadyPassed");
  }

  const hint = hunt.quests.find(({ id }) => id === questId)?.hints.find(({ id }) => id === hintId);
  if (!hint || open.nextHint?.id !== hintId) return refuse("hintNotNext");
  if (open.nextHint.type !== "forPoints") return refuse("hintNotForSale");

  await repos.events.add({ type: "hintBought", id: eventId, gameId, teamId, playerId, questId, hintId, at: now });
  return succeed(hint);
}
