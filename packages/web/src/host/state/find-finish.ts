import type { SubmissionDto, TeamOverviewDto } from "@scavenger-hunt/sdk";

export function findFinish(team: TeamOverviewDto, questId: string): SubmissionDto | undefined {
  return team.progress.submissions.find((sent) => sent.questId === questId && sent.status === "accepted");
}

export function hasOtherFinish(team: TeamOverviewDto, { id, questId }: SubmissionDto): boolean {
  return team.progress.submissions.some(
    (sent) => sent.id !== id && sent.questId === questId && sent.status === "accepted",
  );
}
