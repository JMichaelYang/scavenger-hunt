export interface Hunt {
  id: string;
  name: string;
  durationMs: number;
  quests: Quest[];
}

export interface Quest {
  id: string;
  type: string;
  title: string;
  description: string;
  images: string[];
  points: number;
  answer: QuestAnswer;
  unlock: QuestUnlock;
  hints: Hint[];
}

export interface Hint {
  id: string;
  text: string;
  images: string[];
  unlock: HintUnlock;
}

export type QuestAnswer = { type: "media" } | { type: "text"; accepted: string[] };

export type QuestUnlock =
  | { type: "atStart" }
  | { type: "afterGameStart"; durationMs: number }
  | { type: "afterQuests"; questIds: string[]; count?: number };

export type HintUnlock =
  | { type: "withQuest" }
  | { type: "afterQuestOpens"; durationMs: number }
  | { type: "forPoints"; cost: number };

export function findHuntProblems(hunt: Hunt): string[] {
  const problems: string[] = [];
  if (!(hunt.durationMs > 0)) problems.push("Hunt duration must be more than 0.");

  const questIds = hunt.quests.map((quest) => quest.id);
  for (const id of findDuplicates(questIds)) {
    problems.push(`More than one quest has the id "${id}".`);
  }

  for (const quest of hunt.quests) {
    const name = `Quest "${quest.id}"`;
    if (!(quest.points >= 0)) problems.push(`${name} must be worth 0 or more points.`);
    problems.push(...findUnlockProblems(name, quest.unlock, questIds));
    if (quest.answer.type === "text") {
      const { accepted } = quest.answer;
      if (accepted.length === 0) problems.push(`${name} must accept at least one answer.`);
      for (const text of accepted.filter((text) => normalizeText(text) === "")) {
        problems.push(`${name} answer "${text}" must contain a letter or number.`);
      }
    }

    for (const id of findDuplicates(quest.hints.map((hint) => hint.id))) {
      problems.push(`${name} has more than one hint with the id "${id}".`);
    }
    for (const { id, unlock } of quest.hints) {
      if (unlock.type === "forPoints" && !(unlock.cost >= 0)) {
        problems.push(`${name} hint "${id}" must cost 0 or more points.`);
      }
      if (unlock.type === "afterQuestOpens" && !(unlock.durationMs >= 0)) {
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
      return unlock.durationMs >= 0 ? [] : [`${name} must wait for 0 or more time.`];
    case "afterQuests": {
      const listed = new Set(unlock.questIds);
      if (listed.size === 0) return [`${name} must wait for at least one quest.`];

      const problems = [...listed]
        .filter((id) => !questIds.includes(id))
        .map((id) => `${name} waits for "${id}", which does not exist.`);
      const { count } = unlock;
      if (count !== undefined && !(Number.isInteger(count) && count >= 1 && count <= listed.size)) {
        problems.push(`${name} must wait for between 1 and ${listed.size} of its listed quests.`);
      }
      return problems;
    }
  }
}

export function matchesText(accepted: string[], text: string): boolean {
  const given = normalizeText(text);
  return given !== "" && accepted.some((candidate) => normalizeText(candidate) === given);
}

function normalizeText(text: string): string {
  return text
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, "");
}

export function findDuplicates(ids: string[]): string[] {
  return [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))];
}
