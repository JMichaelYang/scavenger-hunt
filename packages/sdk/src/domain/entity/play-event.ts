import type { EpochMs } from "./game";

export type PlayEvent = SubmittedEvent | HintBoughtEvent | StatusChangedEvent;

interface PlayEventBase {
  id: string;
  gameId: string;
  teamId: string;
  at: EpochMs;
}

export interface SubmittedEvent extends PlayEventBase {
  type: "submitted";
  questId: string;
  answer: SubmittedAnswer;
}

export interface HintBoughtEvent extends PlayEventBase {
  type: "hintBought";
  questId: string;
  hintId: string;
}

export interface StatusChangedEvent extends PlayEventBase {
  type: "statusChanged";
  submissionId: string;
  status: HostStatus;
}

export type HostStatus = "accepted" | "disqualified";

export type SubmittedAnswer = { type: "media"; media: Media[] } | { type: "text"; text: string };

export interface Media {
  id: string;
  kind: "photo" | "video";
}
