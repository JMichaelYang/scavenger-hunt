import { questUnlockFor } from "./game";
import type { Game, Team, Timestamp } from "./game";
import type { Hint, Hunt, Quest } from "./hunt";
import type { HintBoughtEvent, Media, PlayEvent, SubmissionStatus, SubmittedEvent } from "./play-event";

/** Where a team stands. Always worked out from the game's events, never stored. */
export interface TeamProgress {
  openQuests: OpenQuest[];
  /** The latest submission for each submitted quest. */
  submissions: Submission[];
  /** Points from accepted quests, minus the cost of bought hints. Can be negative. */
  score: number;
}

export interface OpenQuest {
  quest: Quest;
  openedAt: Timestamp;
  openHints: Hint[];
  /** The next hint in order. Missing when every hint is open. */
  nextHint?: NextHint;
}

/** Leaves out the hint's content, because the team has not opened it yet. */
export type NextHint =
  | { id: string; type: "forPoints"; cost: number }
  | { id: string; type: "timed"; opensAt: Timestamp };

export interface Submission {
  id: string;
  questId: string;
  media: Media[];
  submittedAt: Timestamp;
  status: SubmissionStatus;
}

export function getTeamProgress(
  hunt: Hunt,
  game: Game,
  team: Team,
  events: PlayEvent[],
  now: Timestamp,
): TeamProgress {
  const teamEvents = events
    .filter((event) => event.gameId === game.id && event.teamId === team.id)
    .sort((a, b) => a.at - b.at);
  const submitted = teamEvents.filter((event) => event.type === "submitted");
  const purchases = teamEvents.filter((event) => event.type === "hintBought");

  const submissions = getSubmissions(hunt, submitted, teamEvents);
  return {
    openQuests: getOpenQuests(hunt, game, team, submitted, purchases, now),
    submissions,
    score: getScore(hunt, submissions, purchases),
  };
}

function getSubmissions(hunt: Hunt, submitted: SubmittedEvent[], events: PlayEvent[]): Submission[] {
  const statuses = new Map<string, SubmissionStatus>();
  for (const event of events) {
    if (event.type === "statusChanged") statuses.set(event.submissionId, event.status);
  }

  return hunt.quests.flatMap((quest) => {
    const latest = submitted.findLast((event) => event.questId === quest.id);
    if (!latest) return [];
    return {
      id: latest.id,
      questId: quest.id,
      media: latest.media,
      submittedAt: latest.at,
      status: statuses.get(latest.id) ?? "accepted",
    };
  });
}

function getScore(hunt: Hunt, submissions: Submission[], purchases: HintBoughtEvent[]): number {
  let score = 0;
  for (const quest of hunt.quests) {
    const submission = submissions.find(({ questId }) => questId === quest.id);
    if (submission?.status === "accepted") score += quest.points;

    for (const hint of quest.hints) {
      if (hint.unlock.type === "forPoints" && findPurchase(purchases, quest, hint)) {
        score -= hint.unlock.cost;
      }
    }
  }
  return score;
}

function getOpenQuests(
  hunt: Hunt,
  game: Game,
  team: Team,
  submitted: SubmittedEvent[],
  purchases: HintBoughtEvent[],
  now: Timestamp,
): OpenQuest[] {
  const { startedAt } = game;
  if (startedAt === undefined) return [];

  // Nothing new opens once time runs out.
  const asOf = Math.min(now, startedAt + hunt.duration);

  // Use first submissions, so submitting again never moves an unlock.
  const firstSubmittedAt = new Map<string, Timestamp>();
  for (const { questId, at } of submitted) {
    if (!firstSubmittedAt.has(questId)) firstSubmittedAt.set(questId, at);
  }

  return hunt.quests.flatMap((quest) => {
    const openedAt = getQuestOpenedAt(team, quest, startedAt, firstSubmittedAt);
    if (openedAt === undefined || openedAt > asOf) return [];
    return { quest, openedAt, ...getHints(quest, openedAt, purchases, asOf) };
  });
}

/** Returns undefined while the quest is still waiting on submissions. */
function getQuestOpenedAt(
  team: Team,
  quest: Quest,
  startedAt: Timestamp,
  firstSubmittedAt: Map<string, Timestamp>,
): Timestamp | undefined {
  const unlock = questUnlockFor(team, quest);
  switch (unlock.type) {
    case "atStart":
      return startedAt;
    case "afterGameStart":
      return startedAt + unlock.duration;
    case "afterQuests": {
      const times = unlock.questIds.map((id) => firstSubmittedAt.get(id));
      return times.every((time) => time !== undefined) ? Math.max(...times) : undefined;
    }
    case "afterSubmissions":
      // Map keeps insertion order, which is the order of first submission.
      return [...firstSubmittedAt.values()][unlock.count - 1];
  }
}

function getHints(
  quest: Quest,
  questOpenedAt: Timestamp,
  purchases: HintBoughtEvent[],
  asOf: Timestamp,
): Pick<OpenQuest, "openHints" | "nextHint"> {
  const openHints: Hint[] = [];
  for (const hint of quest.hints) {
    const { id, unlock } = hint;
    if (unlock.type === "forPoints" && !findPurchase(purchases, quest, hint)) {
      return { openHints, nextHint: { id, type: "forPoints", cost: unlock.cost } };
    }
    if (unlock.type === "afterQuestOpens" && questOpenedAt + unlock.duration > asOf) {
      return { openHints, nextHint: { id, type: "timed", opensAt: questOpenedAt + unlock.duration } };
    }
    openHints.push(hint);
  }
  return { openHints };
}

function findPurchase(purchases: HintBoughtEvent[], quest: Quest, hint: Hint): HintBoughtEvent | undefined {
  return purchases.find((event) => event.questId === quest.id && event.hintId === hint.id);
}
