import type { HostStatus } from "../entity/play-event";
import { loadGame } from "./load-game";
import type { GameRepos } from "./load-game";
import { refuse, succeed } from "./result";
import type { Result } from "./result";
import { getSubmissionStatus } from "./team-progress";

export async function setSubmissionStatus(
  repos: GameRepos,
  input: { eventId: string; gameId: string; submissionId: string; status: HostStatus },
): Promise<Result<undefined, "gameNotFound" | "submissionNotFound">> {
  const { eventId, gameId, submissionId, status } = input;
  const loaded = await loadGame(repos, gameId);
  if (!loaded) return refuse("gameNotFound");
  const { hunt, events, now } = loaded;
  if (events.some((event) => event.id === eventId)) return succeed(undefined);

  const submission = events.filter((event) => event.type === "submitted").find(({ id }) => id === submissionId);
  if (!submission) return refuse("submissionNotFound");

  const statusChanges = events.filter((event) => event.type === "statusChanged");
  if (getSubmissionStatus(hunt, submission, statusChanges) === status) return succeed(undefined);

  const { teamId } = submission;
  await repos.events.add({ type: "statusChanged", id: eventId, gameId, teamId, submissionId, status, at: now });
  return succeed(undefined);
}
