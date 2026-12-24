import { questUnlockFor } from "./game";
import type { Game, Team, Timestamp } from "./game";
import type { Hint, Hunt, Quest } from "./hunt";
import type { HintBoughtEvent, Media, PlayEvent, SubmissionStatus, SubmittedEvent } from "./play-event";

export interface TeamProgress {
  openQuests: OpenQuest[];
  submissions: Submission[];
  score: number;
}

export interface OpenQuest {
  quest: Omit<Quest, "hints">;
  openedAt: Timestamp;
  openHints: Hint[];
  nextHint?: NextHint;
}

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
  const { startedAt } = game;
  if (startedAt === undefined) return { openQuests: [], submissions: [], score: 0 };

  const endsAt = game.endsAt ?? startedAt + hunt.duration;
  const isInPlay = ({ at }: PlayEvent) => at >= startedAt && at <= endsAt;

  const teamEvents = events
    .filter((event) => event.gameId === game.id && event.teamId === team.id)
    .sort((a, b) => a.at - b.at);
  const submitted = teamEvents.filter((event) => event.type === "submitted").filter(isInPlay);
  const purchases = teamEvents.filter((event) => event.type === "hintBought").filter(isInPlay);

  const submissions = getSubmissions(submitted, teamEvents);
  return {
    openQuests: getOpenQuests(hunt, team, startedAt, submitted, purchases, Math.min(now, endsAt)),
    submissions,
    score: getScore(hunt, submissions, purchases),
  };
}

function getSubmissions(submitted: SubmittedEvent[], events: PlayEvent[]): Submission[] {
  const statuses = new Map<string, SubmissionStatus>();
  for (const event of events) {
    if (event.type === "statusChanged") statuses.set(event.submissionId, event.status);
  }

  return submitted.map(({ id, questId, media, at }) => ({
    id,
    questId,
    media,
    submittedAt: at,
    status: statuses.get(id) ?? "accepted",
  }));
}

function getScore(hunt: Hunt, submissions: Submission[], purchases: HintBoughtEvent[]): number {
  let score = 0;
  for (const quest of hunt.quests) {
    const isComplete = submissions.some(({ questId, status }) => questId === quest.id && status === "accepted");
    if (isComplete) score += quest.points;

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
  team: Team,
  startedAt: Timestamp,
  submitted: SubmittedEvent[],
  purchases: HintBoughtEvent[],
  asOf: Timestamp,
): OpenQuest[] {
  const firstSubmittedAt = new Map<string, Timestamp>();
  for (const { questId, at } of submitted) {
    if (!firstSubmittedAt.has(questId)) firstSubmittedAt.set(questId, at);
  }

  return hunt.quests.flatMap((quest) => {
    const openedAt = getQuestOpenedAt(team, quest, startedAt, firstSubmittedAt);
    if (openedAt === undefined || openedAt > asOf) return [];
    const { hints: _, ...visibleQuest } = quest;
    return { quest: visibleQuest, openedAt, ...getHints(quest, openedAt, purchases, asOf) };
  });
}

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
      const listed = new Set(unlock.questIds);
      const times = [...firstSubmittedAt].filter(([id]) => listed.has(id)).map(([, at]) => at);
      return times[(unlock.count ?? listed.size) - 1];
    }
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
