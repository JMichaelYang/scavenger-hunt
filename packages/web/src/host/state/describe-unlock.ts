import type { QuestSummaryDto, QuestUnlockDto } from "@scavenger-hunt/sdk";

export function describeUnlock(unlock: QuestUnlockDto, quests: QuestSummaryDto[]): string {
  switch (unlock.type) {
    case "atStart":
      return "at the start";
    case "afterGameStart":
      return `${Math.round(unlock.durationMs / 60_000)} min after the start`;
    case "afterQuests": {
      const titles = [...new Set(unlock.questIds)].map((id) => getQuestTitle(id, quests));
      const count = unlock.count ?? titles.length;
      const needsAll = count >= titles.length;
      if (titles.length <= 2) return `after ${titles.join(needsAll ? " and " : " or ")}`;
      return needsAll ? `after all ${count} chosen tasks` : `after any ${count} of ${titles.length} chosen tasks`;
    }
  }
}

export function getQuestTitle(id: string, quests: QuestSummaryDto[]): string {
  return quests.find((quest) => quest.id === id)?.title ?? "a task that’s gone";
}
