import type { HuntSummaryDto, QuestUnlockDto } from "@scavenger-hunt/sdk";
import { useState } from "react";

const MINUTE_MS = 60_000;
const MINUTE_STEP = 5;
const USUAL_MINUTES = 30;

export type UnlockForm = ReturnType<typeof useUnlockForm>;

export function useUnlockForm({ quests, durationMs }: HuntSummaryDto, questId?: string, saved?: QuestUnlockDto) {
  const lastStep = Math.ceil(durationMs / MINUTE_MS / MINUTE_STEP) - 1;
  const maxMinutes = Math.max(1, lastStep) * MINUTE_STEP;

  const [type, setType] = useState(saved?.type ?? "atStart");
  const [minutes, setMinutes] = useState(
    saved?.type === "afterGameStart" ? saved.durationMs / MINUTE_MS : Math.min(USUAL_MINUTES, maxMinutes),
  );
  const [chosenIds, setQuestIds] = useState(saved?.type === "afterQuests" ? saved.questIds : []);
  const [chosenCount, setChosenCount] = useState(saved?.type === "afterQuests" ? saved.count : undefined);

  const others = quests.filter((quest) => quest.id !== questId);
  const questIds = others.map((quest) => quest.id).filter((id) => chosenIds.includes(id));
  const count = Math.min(chosenCount ?? questIds.length, questIds.length);

  return {
    type,
    setType,
    minutes,
    setMinutes,
    minuteStep: MINUTE_STEP,
    maxMinutes,
    others,
    questIds,
    setQuestIds,
    count,
    setCount: (next: number) => setChosenCount(next < questIds.length ? next : undefined),
    unlock: toUnlock(type, minutes, questIds, count),
  };
}

function toUnlock(
  type: QuestUnlockDto["type"],
  minutes: number,
  questIds: string[],
  count: number,
): QuestUnlockDto | undefined {
  switch (type) {
    case "atStart":
      return { type };
    case "afterGameStart":
      return { type, durationMs: minutes * MINUTE_MS };
    case "afterQuests":
      if (questIds.length === 0) return undefined;
      return count < questIds.length ? { type, questIds, count } : { type, questIds };
  }
}
