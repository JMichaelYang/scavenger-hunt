import type { SubmissionDto, TeamOverviewDto } from "@scavenger-hunt/sdk";

export function findFinish(team: TeamOverviewDto, questId: string): SubmissionDto | undefined {
  return team.progress.submissions.find((sent) => sent.questId === questId && sent.status === "accepted");
}
