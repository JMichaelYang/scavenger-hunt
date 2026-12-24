import type { SubmittedEvent } from "../../domain/entity/play-event";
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

export type HostStatusDto = "accepted" | "disqualified";

export type SubmissionStatusDto = HostStatusDto | "incorrect";

export function toSubmissionDto(event: SubmittedEvent, status: SubmissionStatusDto): SubmissionDto {
  return {
    id: event.id,
    playerId: event.playerId,
    questId: event.questId,
    answer: toAnswerDto(event.answer),
    submittedAt: event.at,
    status,
  };
}
