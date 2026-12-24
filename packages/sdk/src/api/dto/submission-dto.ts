import type { Submission } from "../../domain/usecase/util/team-progress";
import { toAnswerDto } from "./answer-dto";
import type { AnswerDto } from "./answer-dto";

export interface SubmissionDto {
  id: string;
  playerId: string;
  questId: string;
  answer: AnswerDto;
  submittedAt: number;
  status: SubmissionStatusDto;
}

export type SubmissionStatusDto = "accepted" | "disqualified" | "incorrect";

export function toSubmissionDto(submission: Submission): SubmissionDto {
  return {
    id: submission.id,
    playerId: submission.playerId,
    questId: submission.questId,
    answer: toAnswerDto(submission.answer),
    submittedAt: submission.submittedAt,
    status: submission.status,
  };
}
