import type { Game } from "../../domain/entity/game";
import type { QuestUnlock } from "../../domain/entity/hunt";

export interface GameRow {
  id: string;
  hunt_id: string;
  starts_at: number | null;
  ends_at: number | null;
}

export interface TeamRow {
  game_id: string;
  id: string;
  position: number;
  name: string;
}

export interface PlayerRow {
  game_id: string;
  team_id: string;
  id: string;
  position: number;
  name: string;
}

interface TeamUnlockKey {
  game_id: string;
  team_id: string;
  quest_id: string;
}

interface AtStartColumns {
  type: "atStart";
  duration_ms: null;
  count: null;
}

interface AfterGameStartColumns {
  type: "afterGameStart";
  duration_ms: number;
  count: null;
}

interface AfterQuestsColumns {
  type: "afterQuests";
  duration_ms: null;
  count: number | null;
}

type UnlockColumns = AtStartColumns | AfterGameStartColumns | AfterQuestsColumns;

export type TeamUnlockRow = TeamUnlockKey & UnlockColumns;

export interface TeamUnlockQuestRow {
  game_id: string;
  team_id: string;
  quest_id: string;
  position: number;
  required_quest_id: string;
}

export interface GameRows {
  game: GameRow;
  teams: TeamRow[];
  players: PlayerRow[];
  unlocks: TeamUnlockRow[];
  unlockQuests: TeamUnlockQuestRow[];
}

export function toGameRows(game: Game): GameRows {
  const teams = game.teams.map((team, position) => ({ game_id: game.id, id: team.id, position, name: team.name }));

  const players = game.teams.flatMap((team) =>
    team.players.map((player, position) => ({
      game_id: game.id,
      team_id: team.id,
      id: player.id,
      position,
      name: player.name,
    })),
  );

  const teamUnlocks = game.teams.flatMap((team) =>
    Object.entries(team.unlocks).map(([questId, unlock]) => ({
      key: { game_id: game.id, team_id: team.id, quest_id: questId },
      unlock,
    })),
  );

  return {
    game: {
      id: game.id,
      hunt_id: game.huntId,
      starts_at: game.startsAt ?? null,
      ends_at: game.endsAt ?? null,
    },
    teams,
    players,
    unlocks: teamUnlocks.map(({ key, unlock }) => ({ ...key, ...toUnlockColumns(unlock) })),
    unlockQuests: teamUnlocks.flatMap(({ key, unlock }) =>
      unlock.type === "afterQuests"
        ? unlock.questIds.map((id, position) => ({ ...key, position, required_quest_id: id }))
        : [],
    ),
  };
}

export function fromGameRows({ game, teams, players, unlocks, unlockQuests }: GameRows): Game {
  return {
    id: game.id,
    huntId: game.hunt_id,
    teams: teams.map((team) => ({
      id: team.id,
      name: team.name,
      players: players.filter((player) => player.team_id === team.id).map(({ id, name }) => ({ id, name })),
      unlocks: Object.fromEntries(
        unlocks
          .filter((unlock) => unlock.team_id === team.id)
          .map((unlock) => [unlock.quest_id, fromUnlockRow(unlock, unlockQuests)]),
      ),
    })),
    ...(game.starts_at !== null && { startsAt: game.starts_at }),
    ...(game.ends_at !== null && { endsAt: game.ends_at }),
  };
}

function toUnlockColumns(unlock: QuestUnlock): UnlockColumns {
  switch (unlock.type) {
    case "atStart":
      return { type: unlock.type, duration_ms: null, count: null };
    case "afterGameStart":
      return { type: unlock.type, duration_ms: unlock.durationMs, count: null };
    case "afterQuests":
      return { type: unlock.type, duration_ms: null, count: unlock.count ?? null };
  }
}

function fromUnlockRow(row: TeamUnlockRow, unlockQuests: TeamUnlockQuestRow[]): QuestUnlock {
  switch (row.type) {
    case "atStart":
      return { type: row.type };
    case "afterGameStart":
      return { type: row.type, durationMs: row.duration_ms };
    case "afterQuests":
      return {
        type: row.type,
        questIds: unlockQuests
          .filter((quest) => quest.team_id === row.team_id && quest.quest_id === row.quest_id)
          .map((quest) => quest.required_quest_id),
        ...(row.count !== null && { count: row.count }),
      };
  }
}
