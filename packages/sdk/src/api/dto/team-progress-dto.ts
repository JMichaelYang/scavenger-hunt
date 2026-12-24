import type { TeamProgress } from "../../domain/usecase/util/team-progress";
import { toOpenQuestDto } from "./open-quest-dto";
import type { OpenQuestDto } from "./open-quest-dto";
import { toSubmissionDto } from "./submission-dto";
import type { SubmissionDto } from "./submission-dto";

export interface TeamProgressDto {
  openQuests: OpenQuestDto[];
  submissions: SubmissionDto[];
  score: number;
}

export function toTeamProgressDto(progress: TeamProgress): TeamProgressDto {
  return {
    openQuests: progress.openQuests.map(toOpenQuestDto),
    submissions: progress.submissions.map(toSubmissionDto),
    score: progress.score,
  };
}
