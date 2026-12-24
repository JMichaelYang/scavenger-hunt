import { getEndsAt, isRunning, questUnlockFor } from "../../../domain/entity/game";
import type { Game, Team, EpochMs } from "../../../domain/entity/game";
import { matchesText } from "../../../domain/entity/hunt";
import type { Hint, Hunt, Quest, QuestAnswer } from "../../../domain/entity/hunt";
import type {
  HintBoughtEvent,
  HostStatus,
  PlayEvent,
  QuestOpenedEvent,
  StatusChangedEvent,
  SubmittedAnswer,
  SubmittedEvent,
} from "../../../domain/entity/play-event";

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
  playerId: string;
  questId: string;
  answer: SubmittedAnswer;
  submittedAt: EpochMs;
  status: SubmissionStatus;
}

export type SubmissionStatus = HostStatus | "incorrect";

export function calculateTeamProgress(
  hunt: Hunt,
  game: Game,
  team: Team,
  events: PlayEvent[],
  now: EpochMs,
): TeamProgress {
  const { startsAt } = game;
  if (startsAt === undefined) return { openQuests: [], submissions: [], score: 0 };

  const teamEvents = events
    .filter((event) => event.gameId === game.id && event.teamId === team.id)
    .sort((a, b) => a.at - b.at);
  const inPlay = teamEvents.filter((event) => isRunning(hunt, game, event.at));
  const submitted = inPlay.filter((event) => event.type === "submitted");
  const purchases = inPlay.filter((event) => event.type === "hintBought");
  const manualOpenings = inPlay.filter((event) => event.type === "questOpened");
  const statusChanges = teamEvents.filter((event) => event.type === "statusChanged");

  const submissions = getSubmissions(hunt, submitted, statusChanges);
  const passedAt = getPassedAt(hunt, submitted, statusChanges);
  const asOf = Math.min(now, getEndsAt(hunt, game) ?? now);
  return {
    openQuests: getOpenQuests(hunt, team, startsAt, passedAt, manualOpenings, purchases, asOf),
    submissions,
    score: getScore(hunt, submissions, purchases),
  };
}

export function getSubmissionStatus(
  hunt: Hunt,
  submission: SubmittedEvent,
  statusChanges: StatusChangedEvent[],
): SubmissionStatus {
  const latest = statusChanges.findLast((change) => change.submissionId === submission.id);
  return latest?.status ?? (passesOnItsOwn(hunt, submission) ? "accepted" : "incorrect");
}

function getSubmissions(hunt: Hunt, submitted: SubmittedEvent[], statusChanges: StatusChangedEvent[]): Submission[] {
  return submitted.map((event) => ({
    id: event.id,
    playerId: event.playerId,
    questId: event.questId,
    answer: event.answer,
    submittedAt: event.at,
    status: getSubmissionStatus(hunt, event, statusChanges),
  }));
}

function passesOnItsOwn(hunt: Hunt, { questId, answer }: SubmittedEvent): boolean {
  const expected = hunt.quests.find((quest) => quest.id === questId)?.answer;
  if (expected?.type === "media") return answer.type === "media" && answer.media.length > 0;
  if (expected?.type === "text") return answer.type === "text" && matchesText(expected.accepted, answer.text);
  return false;
}

function getPassedAt(
  hunt: Hunt,
  submitted: SubmittedEvent[],
  statusChanges: StatusChangedEvent[],
): Map<string, EpochMs> {
  const passedAt = new Map<string, EpochMs>();
  for (const submission of submitted) {
    const passing = passesOnItsOwn(hunt, submission)
      ? submission
      : statusChanges.find((change) => change.submissionId === submission.id && change.status === "accepted");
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
  startsAt: EpochMs,
  passedAt: Map<string, EpochMs>,
  manualOpenings: QuestOpenedEvent[],
  purchases: HintBoughtEvent[],
  asOf: EpochMs,
): OpenQuest[] {
  return hunt.quests.flatMap((quest) => {
    const openedAt = Math.min(
      getUnlockedAt(team, quest, startsAt, passedAt) ?? Infinity,
      manualOpenings.find((opening) => opening.questId === quest.id)?.at ?? Infinity,
    );
    if (openedAt > asOf) return [];
    const { hints: _, answer, ...visibleQuest } = quest;
    return {
      quest: visibleQuest,
      answerType: answer.type,
      openedAt,
      ...getHints(quest, openedAt, purchases, asOf),
    };
  });
}

function getUnlockedAt(
  team: Team,
  quest: Quest,
  startsAt: EpochMs,
  passedAt: Map<string, EpochMs>,
): EpochMs | undefined {
  const unlock = questUnlockFor(team, quest);
  switch (unlock.type) {
    case "atStart":
      return startsAt;
    case "afterGameStart":
      return startsAt + unlock.durationMs;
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
