import type { Timestamp } from "./game";

/** Something that happened during a game. Events are only ever added, never changed. */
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
}

export interface HintBoughtEvent extends PlayEventBase {
  type: "hintBought";
  questId: string;
  hintId: string;
}

/** The host accepted or disqualified a submission. */
export interface StatusChangedEvent extends PlayEventBase {
  type: "statusChanged";
  /** Id of the `submitted` event. */
  submissionId: string;
  status: SubmissionStatus;
}

export type SubmissionStatus = "accepted" | "disqualified";

export interface Media {
  kind: "photo" | "video";
  url: string;
}
