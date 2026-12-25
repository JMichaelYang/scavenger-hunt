import type { PlayEvent } from "../../../domain/entity/play-event";

export function hasSubmittedMedia(events: PlayEvent[], teamId: string, mediaId: string): boolean {
  return events.some(
    (event) =>
      event.type === "submitted" &&
      event.teamId === teamId &&
      event.answer.type === "media" &&
      event.answer.media.some(({ id }) => id === mediaId),
  );
}
