export type Duration = number;

export interface Hunt {
  id: string;
  name: string;
  duration: Duration;
  quests: Quest[];
}

export interface Quest {
  id: string;
  type: string;
  title: string;
  description: string;
  images: string[];
  points: number;
  answers?: string[];
  unlock: QuestUnlock;
  hints: Hint[];
}

export interface Hint {
  id: string;
  text: string;
  images: string[];
  unlock: HintUnlock;
}

export type QuestUnlock =
  | { type: "atStart" }
  | { type: "afterGameStart"; duration: Duration }
  | { type: "afterQuests"; questIds: string[]; count?: number };

export type HintUnlock =
  | { type: "withQuest" }
  | { type: "afterQuestOpens"; duration: Duration }
  | { type: "forPoints"; cost: number };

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
    if (quest.answers?.length === 0) problems.push(`${name} must accept at least one answer.`);
    for (const answer of quest.answers ?? []) {
      if (normalizeAnswer(answer) === "") problems.push(`${name} answer "${answer}" must contain a letter or number.`);
    }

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

export function isCorrectAnswer(answers: string[], answer: string): boolean {
  const given = normalizeAnswer(answer);
  return given !== "" && answers.some((accepted) => normalizeAnswer(accepted) === given);
}

function normalizeAnswer(answer: string): string {
  return answer
    .normalize("NFKD")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, "");
}

export function findDuplicates(ids: string[]): string[] {
  return [...new Set(ids.filter((id, index) => ids.indexOf(id) !== index))];
}
