import { questUnlockFor } from "../entity/game";
import type { Game, Team, EpochMs } from "../entity/game";
import { matchesText } from "../entity/hunt";
import type { Hint, Hunt, Quest, QuestAnswer } from "../entity/hunt";
import type { HintBoughtEvent, HostStatus, PlayEvent, SubmittedAnswer, SubmittedEvent } from "../entity/play-event";

export interface TeamProgress {
  openQuests: OpenQuest[];
  submissions: Submission[];
  score: number;
}

export interface OpenQuest {
  quest: Omit<Quest, "hints" | "answer">;
  answerType: QuestAnswer["type"];
  openedAt: EpochMs;
  openHints: Hint[];
  nextHint?: NextHint;
}

export type NextHint =
  | { id: string; type: "forPoints"; cost: number }
  | { id: string; type: "timed"; opensAt: EpochMs };

export interface Submission {
  id: string;
  questId: string;
  answer: SubmittedAnswer;
  submittedAt: EpochMs;
  status: SubmissionStatus;
}

export type SubmissionStatus = HostStatus | "incorrect";

export function getTeamProgress(
  hunt: Hunt,
  game: Game,
  team: Team,
  events: PlayEvent[],
  now: EpochMs,
): TeamProgress {
  const { startedAt } = game;
  if (startedAt === undefined) return { openQuests: [], submissions: [], score: 0 };

  const endsAt = game.endsAt ?? startedAt + hunt.durationMs;
  const isInPlay = ({ at }: PlayEvent) => at >= startedAt && at <= endsAt;

  const teamEvents = events
    .filter((event) => event.gameId === game.id && event.teamId === team.id)
    .sort((a, b) => a.at - b.at);
  const submitted = teamEvents.filter((event) => event.type === "submitted").filter(isInPlay);
  const purchases = teamEvents.filter((event) => event.type === "hintBought").filter(isInPlay);

  const submissions = getSubmissions(hunt, submitted, teamEvents);
  return {
    openQuests: getOpenQuests(hunt, team, startedAt, getPassedAt(hunt, submitted, teamEvents), purchases, Math.min(now, endsAt)),
    submissions,
    score: getScore(hunt, submissions, purchases),
  };
}

function getSubmissions(hunt: Hunt, submitted: SubmittedEvent[], events: PlayEvent[]): Submission[] {
  const statuses = new Map<string, HostStatus>();
  for (const event of events) {
    if (event.type === "statusChanged") statuses.set(event.submissionId, event.status);
  }

  return submitted.map((event) => ({
    id: event.id,
    questId: event.questId,
    answer: event.answer,
    submittedAt: event.at,
    status: statuses.get(event.id) ?? (passesOnItsOwn(hunt, event) ? "accepted" : "incorrect"),
  }));
}

function passesOnItsOwn(hunt: Hunt, { questId, answer }: SubmittedEvent): boolean {
  const expected = hunt.quests.find((quest) => quest.id === questId)?.answer;
  if (expected?.type === "media") return answer.type === "media" && answer.media.length > 0;
  if (expected?.type === "text") return answer.type === "text" && matchesText(expected.accepted, answer.text);
  return false;
}

function getPassedAt(hunt: Hunt, submitted: SubmittedEvent[], events: PlayEvent[]): Map<string, EpochMs> {
  const passedAt = new Map<string, EpochMs>();
  for (const submission of submitted) {
    const passing = passesOnItsOwn(hunt, submission)
      ? submission
      : events.find(
          (event) =>
            event.type === "statusChanged" && event.submissionId === submission.id && event.status === "accepted",
        );
    if (!passing) continue;
    passedAt.set(submission.questId, Math.min(passing.at, passedAt.get(submission.questId) ?? Infinity));
  }
  return passedAt;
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
  startedAt: EpochMs,
  passedAt: Map<string, EpochMs>,
  purchases: HintBoughtEvent[],
  asOf: EpochMs,
): OpenQuest[] {
  return hunt.quests.flatMap((quest) => {
    const openedAt = getQuestOpenedAt(team, quest, startedAt, passedAt);
    if (openedAt === undefined || openedAt > asOf) return [];
    const { hints: _, answer, ...visibleQuest } = quest;
    return {
      quest: visibleQuest,
      answerType: answer.type,
      openedAt,
      ...getHints(quest, openedAt, purchases, asOf),
    };
  });
}

function getQuestOpenedAt(
  team: Team,
  quest: Quest,
  startedAt: EpochMs,
  passedAt: Map<string, EpochMs>,
): EpochMs | undefined {
  const unlock = questUnlockFor(team, quest);
  switch (unlock.type) {
    case "atStart":
      return startedAt;
    case "afterGameStart":
      return startedAt + unlock.durationMs;
    case "afterQuests": {
      const listed = new Set(unlock.questIds);
      const times = [...passedAt]
        .filter(([id]) => listed.has(id))
        .map(([, at]) => at)
        .sort((a, b) => a - b);
      return times[(unlock.count ?? listed.size) - 1];
    }
  }
}

function getHints(
  quest: Quest,
  questOpenedAt: EpochMs,
  purchases: HintBoughtEvent[],
  asOf: EpochMs,
): Pick<OpenQuest, "openHints" | "nextHint"> {
  const openHints: Hint[] = [];
  for (const hint of quest.hints) {
    const { id, unlock } = hint;
    if (unlock.type === "forPoints" && !findPurchase(purchases, quest, hint)) {
      return { openHints, nextHint: { id, type: "forPoints", cost: unlock.cost } };
    }
    if (unlock.type === "afterQuestOpens" && questOpenedAt + unlock.durationMs > asOf) {
      return { openHints, nextHint: { id, type: "timed", opensAt: questOpenedAt + unlock.durationMs } };
    }
    openHints.push(hint);
  }
  return { openHints };
}

function findPurchase(purchases: HintBoughtEvent[], quest: Quest, hint: Hint): HintBoughtEvent | undefined {
  return purchases.find((event) => event.questId === quest.id && event.hintId === hint.id);
}
