import { findDuplicates, findUnlockProblems } from "./hunt";
import type { Hunt, Quest, QuestUnlock } from "./hunt";

export type Timestamp = number;

export interface Game {
  id: string;
  huntId: string;
  teams: Team[];
  startedAt?: Timestamp;
  endsAt?: Timestamp;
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

function findUnreachableQuests(hunt: Hunt, team: Team): Quest[] {
  const reachable = new Set<string>();
  const canOpen = (quest: Quest): boolean => {
    const unlock = questUnlockFor(team, quest);
    switch (unlock.type) {
      case "atStart":
        return true;
      case "afterGameStart":
        return unlock.duration < hunt.duration;
      case "afterQuests": {
        const listed = [...new Set(unlock.questIds)];
        return listed.filter((id) => reachable.has(id)).length >= (unlock.count ?? listed.length);
      }
    }
  };

  let closed = hunt.quests;
  for (;;) {
    const opened = closed.filter(canOpen);
    if (opened.length === 0) return closed;
    for (const quest of opened) reachable.add(quest.id);
    closed = closed.filter((quest) => !reachable.has(quest.id));
  }
}
