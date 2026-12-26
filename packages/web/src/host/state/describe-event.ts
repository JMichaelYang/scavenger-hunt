import type { AnswerDto, GameOverviewDto, MediaDto, TeamEventDto, TeamOverviewDto } from "@scavenger-hunt/sdk";
import { findFinish } from "./find-finish";

export type EventDescription = { text: string; questTitle?: string; points?: number };

export function describeEvent(
  event: TeamEventDto,
  team: TeamOverviewDto,
  { quests, startsAt }: GameOverviewDto,
): EventDescription {
  const findQuest = (questId: string | undefined) => quests.find(({ id }) => id === questId);
  const findSubmission = (submissionId: string) => team.progress.submissions.find(({ id }) => id === submissionId);

  switch (event.type) {
    case "gameStarted":
      return { text: "The game started" };
    case "questsOpened": {
      const count = event.questIds.length;
      const more = event.at === startsAt ? "" : " more";
      return {
        text: `${count}${more} ${count === 1 ? "task" : "tasks"} opened`,
        questTitle: count === 1 ? findQuest(event.questIds[0])?.title : undefined,
      };
    }
    case "answerSubmitted": {
      const submission = findSubmission(event.submissionId);
      const quest = findQuest(submission?.questId);
      const finished = quest && findFinish(team, quest.id)?.id === event.submissionId;
      return {
        text: `${getPlayerName(team, submission?.playerId)} ${describeAnswer(submission?.answer)}`,
        questTitle: quest?.title,
        points: finished ? quest.points : undefined,
      };
    }
    case "hintBought":
      return {
        text: `${getPlayerName(team, event.playerId)} bought a hint`,
        questTitle: findQuest(event.questId)?.title,
        points: -event.cost,
      };
    case "statusChanged": {
      const submission = findSubmission(event.submissionId);
      const verb = event.status === "accepted" ? "accepted" : "turned down";
      return {
        text: `You ${verb} their ${nameAnswer(submission?.answer)}`,
        questTitle: findQuest(submission?.questId)?.title,
      };
    }
    case "questOpenedByHost":
      return { text: "You opened a task", questTitle: findQuest(event.questId)?.title };
  }
}

export function getPlayerName(team: TeamOverviewDto, playerId: string | undefined): string {
  return team.players.find(({ id }) => id === playerId)?.name ?? "Someone";
}

function describeAnswer(answer: AnswerDto | undefined): string {
  if (answer?.type === "text") return `answered “${answer.text}”`;
  if (answer?.type !== "media") return "sent an answer";
  const count = answer.media.length;
  return `sent ${count === 1 ? "a" : count} ${nameMedia(answer.media)}`;
}

export function nameAnswer(answer: AnswerDto | undefined): string {
  return answer?.type === "media" ? nameMedia(answer.media) : "answer";
}

export function nameMedia(media: MediaDto[]): string {
  const kinds = new Set(media.map(({ kind }) => kind));
  if (kinds.size > 1) return "photos and videos";
  const kind = kinds.has("video") ? "video" : "photo";
  return media.length === 1 ? kind : `${kind}s`;
}
