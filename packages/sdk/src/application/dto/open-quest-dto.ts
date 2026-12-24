import type { Quest } from "../../domain/entity/hunt";
import type { AnswerDto } from "./answer-dto";
import type { HintDto } from "./hint-dto";

export interface OpenQuestDto {
  id: string;
  type: string;
  title: string;
  description: string;
  images: string[];
  points: number;
  answerType: AnswerDto["type"];
  openedAt: number;
  openHints: HintDto[];
  nextHint?: NextHintDto;
}

export type NextHintDto =
  | { id: string; type: "forPoints"; cost: number }
  | { id: string; type: "timed"; opensAt: number };

export function toOpenQuestDto(
  quest: Quest,
  openedAt: number,
  hints: Pick<OpenQuestDto, "openHints" | "nextHint">,
): OpenQuestDto {
  return {
    id: quest.id,
    type: quest.type,
    title: quest.title,
    description: quest.description,
    images: [...quest.images],
    points: quest.points,
    answerType: quest.answer.type,
    openedAt,
    openHints: hints.openHints,
    nextHint: hints.nextHint,
  };
}
