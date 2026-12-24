import type { NextHint, OpenQuest } from "../../domain/usecase/util/team-progress";
import type { AnswerDto } from "./answer-dto";
import { toHintDto } from "./hint-dto";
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

export function toOpenQuestDto(openQuest: OpenQuest): OpenQuestDto {
  const { quest, answerType, openedAt, openHints, nextHint } = openQuest;
  return {
    id: quest.id,
    type: quest.type,
    title: quest.title,
    description: quest.description,
    images: [...quest.images],
    points: quest.points,
    answerType,
    openedAt,
    openHints: openHints.map(toHintDto),
    nextHint: nextHint && toNextHintDto(nextHint),
  };
}

function toNextHintDto(nextHint: NextHint): NextHintDto {
  switch (nextHint.type) {
    case "forPoints":
      return { id: nextHint.id, type: "forPoints", cost: nextHint.cost };
    case "timed":
      return { id: nextHint.id, type: "timed", opensAt: nextHint.opensAt };
  }
}
