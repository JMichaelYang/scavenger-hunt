import type { OpenQuestDto } from "./open-quest-dto";
import type { SubmissionDto } from "./submission-dto";

export interface TeamProgressDto {
  openQuests: OpenQuestDto[];
  submissions: SubmissionDto[];
  score: number;
}
