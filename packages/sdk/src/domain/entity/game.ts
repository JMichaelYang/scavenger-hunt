import { findDuplicates, findUnlockProblems } from "./hunt";
import type { Hunt, Quest, QuestUnlock } from "./hunt";

/** Point in time, in milliseconds since the Unix epoch. */
export type Timestamp = number;

/** One playing of a hunt. */
export interface Game {
  id: string;
  huntId: string;
  teams: Team[];
  /** Missing until the game starts. */
  startedAt?: Timestamp;
}

export interface Team {
  id: string;
  name: string;
  players: Player[];
  /** Replaces the unlock of individual quests for this team, by quest id. */
  unlocks: Record<string, QuestUnlock>;
}

export interface Player {
  id: string;
  name: string;
}

export function questUnlockFor(team: Team, quest: Quest): QuestUnlock {
  return team.unlocks[quest.id] ?? quest.unlock;
}

/**
 * Describes each mistake in how a game is set up for its hunt. Empty when there are none.
 * Expects the hunt itself to have no problems.
 */
export function findGameProblems(hunt: Hunt, game: Game): string[] {
  const problems: string[] = [];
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
    for (const quest of findUnreachableQuests(hunt, team)) {
      problems.push(`${name} can never open quest "${quest.id}".`);
    }
  }
  return problems;
}

/** Finds quests that stay closed even if the team submits everything it can. */
function findUnreachableQuests(hunt: Hunt, team: Team): Quest[] {
  const reachable = new Set<string>();
  const canOpen = (quest: Quest): boolean => {
    const unlock = questUnlockFor(team, quest);
    switch (unlock.type) {
      case "atStart":
        return true;
      case "afterGameStart":
        return unlock.duration < hunt.duration;
      case "afterQuests":
        return unlock.questIds.every((id) => reachable.has(id));
      case "afterSubmissions":
        return reachable.size >= unlock.count;
    }
  };

  // Each newly reachable quest can make others reachable, so repeat until nothing changes.
  let closed = hunt.quests;
  for (;;) {
    const opened = closed.filter(canOpen);
    if (opened.length === 0) return closed;
    for (const quest of opened) reachable.add(quest.id);
    closed = closed.filter((quest) => !reachable.has(quest.id));
  }
}
