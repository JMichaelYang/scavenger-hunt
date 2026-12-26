import type { HostStatusDto } from "./submission-dto";

export type TeamEventDto =
  | GameStartedEventDto
  | QuestsOpenedEventDto
  | AnswerSubmittedEventDto
  | HintBoughtEventDto
  | StatusChangedEventDto
  | QuestOpenedByHostEventDto;

interface TeamEventBaseDto {
  id: string;
  at: number;
}

export interface GameStartedEventDto extends TeamEventBaseDto {
  type: "gameStarted";
}

export interface QuestsOpenedEventDto extends TeamEventBaseDto {
  type: "questsOpened";
  questIds: string[];
}

export interface AnswerSubmittedEventDto extends TeamEventBaseDto {
  type: "answerSubmitted";
  submissionId: string;
}

export interface HintBoughtEventDto extends TeamEventBaseDto {
  type: "hintBought";
  playerId: string;
  questId: string;
  hintId: string;
  cost: number;
}

export interface StatusChangedEventDto extends TeamEventBaseDto {
  type: "statusChanged";
  submissionId: string;
  status: HostStatusDto;
}

export interface QuestOpenedByHostEventDto extends TeamEventBaseDto {
  type: "questOpenedByHost";
  questId: string;
}
