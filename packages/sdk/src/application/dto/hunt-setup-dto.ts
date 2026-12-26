import type { Hint, HintUnlock, Hunt, Quest, QuestAnswer, QuestUnlock } from "../../domain/entity/hunt";

export interface HuntSetupDto {
  id: string;
  name: string;
  durationMs: number;
  quests: QuestSetupDto[];
}

export interface QuestSetupDto {
  id: string;
  type: string;
  title: string;
  description: string;
  images: string[];
  points: number;
  answer: QuestAnswerSetupDto;
  unlock: QuestUnlockDto;
  hints: HintSetupDto[];
}

export interface HintSetupDto {
  id: string;
  text: string;
  images: string[];
  unlock: HintUnlockDto;
}

export type QuestAnswerSetupDto = { type: "media" } | { type: "text"; accepted: string[] };

export type QuestUnlockDto =
  | { type: "atStart" }
  | { type: "afterGameStart"; durationMs: number }
  | { type: "afterQuests"; questIds: string[]; count?: number };

export type HintUnlockDto =
  | { type: "withQuest" }
  | { type: "afterQuestOpens"; durationMs: number }
  | { type: "forPoints"; cost: number };

export function fromHuntSetupDto(hunt: HuntSetupDto): Hunt {
  return {
    id: hunt.id,
    name: hunt.name,
    durationMs: hunt.durationMs,
    quests: hunt.quests.map(fromQuestSetupDto),
  };
}

export function fromQuestUnlockDto(unlock: QuestUnlockDto): QuestUnlock {
  switch (unlock.type) {
    case "atStart":
      return { type: "atStart" };
    case "afterGameStart":
      return { type: "afterGameStart", durationMs: unlock.durationMs };
    case "afterQuests":
      return { type: "afterQuests", questIds: [...unlock.questIds], count: unlock.count };
  }
}

export function toQuestUnlockDto(unlock: QuestUnlock): QuestUnlockDto {
  switch (unlock.type) {
    case "atStart":
      return { type: "atStart" };
    case "afterGameStart":
      return { type: "afterGameStart", durationMs: unlock.durationMs };
    case "afterQuests":
      return { type: "afterQuests", questIds: [...unlock.questIds], count: unlock.count };
  }
}

function fromQuestSetupDto(quest: QuestSetupDto): Quest {
  return {
    id: quest.id,
    type: quest.type,
    title: quest.title,
    description: quest.description,
    images: [...quest.images],
    points: quest.points,
    answer: fromQuestAnswerSetupDto(quest.answer),
    unlock: fromQuestUnlockDto(quest.unlock),
    hints: quest.hints.map(fromHintSetupDto),
  };
}

function fromHintSetupDto(hint: HintSetupDto): Hint {
  return { id: hint.id, text: hint.text, images: [...hint.images], unlock: fromHintUnlockDto(hint.unlock) };
}

function fromQuestAnswerSetupDto(answer: QuestAnswerSetupDto): QuestAnswer {
  switch (answer.type) {
    case "media":
      return { type: "media" };
    case "text":
      return { type: "text", accepted: [...answer.accepted] };
  }
}

function fromHintUnlockDto(unlock: HintUnlockDto): HintUnlock {
  switch (unlock.type) {
    case "withQuest":
      return { type: "withQuest" };
    case "afterQuestOpens":
      return { type: "afterQuestOpens", durationMs: unlock.durationMs };
    case "forPoints":
      return { type: "forPoints", cost: unlock.cost };
  }
}
