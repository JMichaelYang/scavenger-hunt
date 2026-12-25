import type { Media, SubmittedAnswer } from "../../domain/entity/play-event";

export type AnswerDto = { type: "media"; media: MediaDto[] } | { type: "text"; text: string };

export interface MediaDto {
  id: string;
  kind: "photo" | "video";
}

export function toAnswerDto(answer: SubmittedAnswer): AnswerDto {
  switch (answer.type) {
    case "media":
      return { type: "media", media: answer.media.map(toMediaDto) };
    case "text":
      return { type: "text", text: answer.text };
  }
}

export function fromAnswerDto(answer: AnswerDto): SubmittedAnswer {
  switch (answer.type) {
    case "media":
      return { type: "media", media: answer.media.map(fromMediaDto) };
    case "text":
      return { type: "text", text: answer.text };
  }
}

export function toMediaDto(media: Media): MediaDto {
  return { id: media.id, kind: media.kind };
}

function fromMediaDto(media: MediaDto): Media {
  return { id: media.id, kind: media.kind };
}
