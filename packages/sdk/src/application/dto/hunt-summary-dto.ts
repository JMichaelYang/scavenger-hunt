import type { Hunt, Quest } from "../../domain/entity/hunt";
import { toQuestUnlockDto } from "./hunt-setup-dto";
import type { QuestUnlockDto } from "./hunt-setup-dto";

export interface HuntSummaryDto {
  id: string;
  name: string;
  durationMs: number;
  quests: QuestSummaryDto[];
}

export interface QuestSummaryDto {
  id: string;
  title: string;
  type: string;
  unlock: QuestUnlockDto;
}

export function toHuntSummaryDto(hunt: Hunt): HuntSummaryDto {
  return {
    id: hunt.id,
    name: hunt.name,
    durationMs: hunt.durationMs,
    quests: hunt.quests.map(toQuestSummaryDto),
  };
}

function toQuestSummaryDto(quest: Quest): QuestSummaryDto {
  return { id: quest.id, title: quest.title, type: quest.type, unlock: toQuestUnlockDto(quest.unlock) };
}
