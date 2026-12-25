import type { Media, PlayEvent } from "../../../domain/entity/play-event";

export function getSubmittedMedia(events: PlayEvent[], teamId: string): Media[] {
  const media = new Map<string, Media>();
  for (const event of events) {
    if (event.type !== "submitted" || event.teamId !== teamId || event.answer.type !== "media") continue;
    for (const item of event.answer.media) {
      if (!media.has(item.id)) media.set(item.id, item);
    }
  }
  return [...media.values()];
}

export function hasSubmittedMedia(events: PlayEvent[], teamId: string, mediaId: string): boolean {
  return getSubmittedMedia(events, teamId).some(({ id }) => id === mediaId);
}
