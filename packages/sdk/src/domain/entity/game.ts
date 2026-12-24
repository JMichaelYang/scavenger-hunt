import { findDuplicates, findUnlockProblems } from "./hunt";
import type { Hunt, Quest, QuestUnlock } from "./hunt";

export type EpochMs = number;

export interface Game {
  id: string;
  huntId: string;
  teams: Team[];
  startsAt?: EpochMs;
  endsAt?: EpochMs;
}

export interface Team {
  id: string;
  name: string;
  players: Player[];
  unlocks: Record<string, QuestUnlock>;
}

export interface Player {
  id: string;
  name: string;
}

export function questUnlockFor(team: Team, quest: Quest): QuestUnlock {
  return team.unlocks[quest.id] ?? quest.unlock;
}

export function getEndsAt(hunt: Hunt, game: Game): EpochMs | undefined {
  if (game.startsAt === undefined) return undefined;
  return game.endsAt ?? game.startsAt + hunt.durationMs;
}

export function hasStarted(game: Game, now: EpochMs): boolean {
  return game.startsAt !== undefined && now >= game.startsAt;
}

export function isOver(hunt: Hunt, game: Game, now: EpochMs): boolean {
  const endsAt = getEndsAt(hunt, game);
  return endsAt !== undefined && now >= endsAt;
}

export function isRunning(hunt: Hunt, game: Game, now: EpochMs): boolean {
  return hasStarted(game, now) && !isOver(hunt, game, now);
}

export function findGameProblems(hunt: Hunt, game: Game): string[] {
  if (game.huntId !== hunt.id) return [`Game is for hunt "${game.huntId}", not "${hunt.id}".`];

  const problems: string[] = [];
  if (game.teams.length === 0) problems.push("Game must have at least one team.");

  const questIds = hunt.quests.map((quest) => quest.id);

  for (const id of findDuplicates(game.teams.map((team) => team.id))) {
    problems.push(`More than one team has the id "${id}".`);
  }
  for (const id of findDuplicates(game.teams.flatMap((team) => team.players.map((player) => player.id)))) {
    problems.push(`Player "${id}" is on a team more than once.`);
  }

  for (const team of game.teams) {
    const name = `Team "${team.id}"`;
    for (const [questId, unlock] of Object.entries(team.unlocks)) {
      if (!questIds.includes(questId)) {
        problems.push(`${name} has an unlock for quest "${questId}", which does not exist.`);
      }
      problems.push(...findUnlockProblems(`${name} quest "${questId}"`, unlock, questIds));
    }
    problems.push(...findUnreachableContent(hunt, team).map((content) => `${name} can never open ${content}.`));
  }
  return problems;
}

function findUnreachableContent(hunt: Hunt, team: Team): string[] {
  const openings = findEarliestOpenings(hunt, team);
  return hunt.quests.flatMap((quest) => {
    const opensAfterMs = openings.get(quest.id) ?? Infinity;
    if (opensAfterMs >= hunt.durationMs) return [`quest "${quest.id}"`];
    return quest.hints
      .filter(({ unlock }) => unlock.type === "afterQuestOpens" && opensAfterMs + unlock.durationMs >= hunt.durationMs)
      .map((hint) => `hint "${hint.id}" of quest "${quest.id}"`);
  });
}

function findEarliestOpenings(hunt: Hunt, team: Team): Map<string, number> {
  const openings = new Map<string, number>();
  const getOpening = (quest: Quest): number => {
    const unlock = questUnlockFor(team, quest);
    switch (unlock.type) {
      case "atStart":
        return 0;
      case "afterGameStart":
        return unlock.durationMs;
      case "afterQuests": {
        const listed = [...new Set(unlock.questIds)];
        const times = listed.map((id) => openings.get(id) ?? Infinity).sort((a, b) => a - b);
        return times[(unlock.count ?? listed.length) - 1] ?? Infinity;
      }
    }
  };

  let changed = true;
  while (changed) {
    changed = false;
    for (const quest of hunt.quests) {
      const opening = getOpening(quest);
      if (opening < (openings.get(quest.id) ?? Infinity)) {
        openings.set(quest.id, opening);
        changed = true;
      }
    }
  }
  return openings;
}
