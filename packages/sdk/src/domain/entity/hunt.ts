/** Length of time in milliseconds. */
export type Duration = number;

/** The content of a scavenger hunt, written before anyone plays it. */
export interface Hunt {
  id: string;
  name: string;
  duration: Duration;
  quests: Quest[];
}

export interface Quest {
  id: string;
  /** Freeform label for display, such as "main" or "side". */
  type: string;
  title: string;
  description: string;
  /** Image URLs. */
  images: string[];
  points: number;
  unlock: QuestUnlock;
  /** Opened in order. */
  hints: Hint[];
}

export interface Hint {
  id: string;
  text: string;
  /** Image URLs. */
  images: string[];
  unlock: HintUnlock;
}

export type QuestUnlock =
  | { type: "atStart" }
  | { type: "afterGameStart"; duration: Duration }
  /** Opens once the team has submitted every listed quest. */
  | { type: "afterQuests"; questIds: string[] }
  /** Opens once the team has submitted any `count` different quests. */
  | { type: "afterSubmissions"; count: number };

export type HintUnlock =
  | { type: "withQuest" }
  | { type: "afterQuestOpens"; duration: Duration }
  | { type: "forPoints"; cost: number };

/** Describes each mistake in a hunt's content. Empty when there are none. */
export function findHuntProblems(hunt: Hunt): string[] {
  const problems: string[] = [];
  if (!(hunt.duration > 0)) problems.push("Hunt duration must be more than 0.");

  const questIds = hunt.quests.map((quest) => quest.id);
  for (const id of findDuplicates(questIds)) {
    problems.push(`More than one quest has the id "${id}".`);
  }

  for (const quest of hunt.quests) {
    const name = `Quest "${quest.id}"`;
    if (!(quest.points >= 0)) problems.push(`${name} must be worth 0 or more points.`);
    problems.push(...findUnlockProblems(name, quest.unlock, questIds));

    for (const id of findDuplicates(quest.hints.map((hint) => hint.id))) {
      problems.push(`${name} has more than one hint with the id "${id}".`);
    }
    for (const { id, unlock } of quest.hints) {
      if (unlock.type === "forPoints" && !(unlock.cost >= 0)) {
        problems.push(`${name} hint "${id}" must cost 0 or more points.`);
      }
      if (unlock.type === "afterQuestOpens" && !(unlock.duration >= 0)) {
        problems.push(`${name} hint "${id}" must wait for 0 or more time.`);
      }
    }
  }
  return problems;
}

export function findUnlockProblems(name: string, unlock: QuestUnlock, questIds: string[]): string[] {
  switch (unlock.type) {
    case "atStart":
      return [];
    case "afterGameStart":
      return unlock.duration >= 0 ? [] : [`${name} must wait for 0 or more time.`];
    case "afterSubmissions":
      return Number.isInteger(unlock.count) && unlock.count > 0
        ? []
        : [`${name} must wait for a whole number of submissions, 1 or more.`];
    case "afterQuests":
      if (unlock.questIds.length === 0) return [`${name} must wait for at least one quest.`];
      return unlock.questIds
        .filter((id) => !questIds.includes(id))
        .map((id) => `${name} waits for "${id}", which does not exist.`);
  }
}

export function findDuplicates(ids: string[]): string[] {
  return [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))];
}
