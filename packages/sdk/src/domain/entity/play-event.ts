import type { Timestamp } from "./game";

export type PlayEvent = SubmittedEvent | HintBoughtEvent | StatusChangedEvent;

interface PlayEventBase {
  id: string;
  gameId: string;
  teamId: string;
  at: Timestamp;
}

export interface SubmittedEvent extends PlayEventBase {
  type: "submitted";
  questId: string;
  media: Media[];
  answer?: string;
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

export interface Media {
  id: string;
  kind: "photo" | "video";
}
