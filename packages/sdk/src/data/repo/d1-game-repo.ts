import type { Game } from "../../domain/entity/game";
import type { GameRepo } from "../../application/repo/game-repo";
import { fromGameRows, toGameRows } from "../model/game-model";
import type { GameRow, PlayerRow, TeamRow, TeamUnlockQuestRow, TeamUnlockRow } from "../model/game-model";
import type { D1Source, SqlStatement } from "../source/d1-source";

export class D1GameRepo implements GameRepo {
  private readonly source: D1Source;

  constructor(source: D1Source) {
    this.source = source;
  }

  async get(gameId: string): Promise<Game | undefined> {
    const values = [gameId];
    const [[game], teams, players, unlocks, unlockQuests] = await this.source.readBatch<
      [GameRow, TeamRow, PlayerRow, TeamUnlockRow, TeamUnlockQuestRow]
    >([
      { sql: "SELECT id, hunt_id, starts_at, ends_at FROM games WHERE id = ?", values },
      { sql: "SELECT game_id, id, position, name FROM teams WHERE game_id = ? ORDER BY position", values },
      { sql: "SELECT game_id, team_id, id, position, name FROM players WHERE game_id = ? ORDER BY position", values },
      { sql: "SELECT game_id, team_id, quest_id, type, duration_ms, count FROM team_unlocks WHERE game_id = ?", values },
      {
        sql: `SELECT game_id, team_id, quest_id, position, required_quest_id
          FROM team_unlock_quests WHERE game_id = ? ORDER BY position`,
        values,
      },
    ]);
    return game && fromGameRows({ game, teams, players, unlocks, unlockQuests });
  }

  async list(): Promise<Game[]> {
    const [games, teams, players, unlocks, unlockQuests] = await this.source.readBatch<
      [GameRow, TeamRow, PlayerRow, TeamUnlockRow, TeamUnlockQuestRow]
    >([
      { sql: "SELECT id, hunt_id, starts_at, ends_at FROM games ORDER BY rowid DESC", values: [] },
      { sql: "SELECT game_id, id, position, name FROM teams ORDER BY position", values: [] },
      { sql: "SELECT game_id, team_id, id, position, name FROM players ORDER BY position", values: [] },
      { sql: "SELECT game_id, team_id, quest_id, type, duration_ms, count FROM team_unlocks", values: [] },
      {
        sql: "SELECT game_id, team_id, quest_id, position, required_quest_id FROM team_unlock_quests ORDER BY position",
        values: [],
      },
    ]);
    return games.map((game) => {
      const isInGame = (row: { game_id: string }) => row.game_id === game.id;
      return fromGameRows({
        game,
        teams: teams.filter(isInGame),
        players: players.filter(isInGame),
        unlocks: unlocks.filter(isInGame),
        unlockQuests: unlockQuests.filter(isInGame),
      });
    });
  }

  async save(game: Game): Promise<void> {
    const rows = toGameRows(game);
    await this.source.writeBatch([
      {
        sql: `INSERT INTO games (id, hunt_id, starts_at, ends_at) VALUES (?, ?, ?, ?)
          ON CONFLICT (id) DO UPDATE SET
            hunt_id = excluded.hunt_id, starts_at = excluded.starts_at, ends_at = excluded.ends_at`,
        values: [rows.game.id, rows.game.hunt_id, rows.game.starts_at, rows.game.ends_at],
      },
      ...deleteTeams(game.id),
      ...rows.teams.map((team) => ({
        sql: "INSERT INTO teams (game_id, id, position, name) VALUES (?, ?, ?, ?)",
        values: [team.game_id, team.id, team.position, team.name],
      })),
      ...rows.players.map((player) => ({
        sql: "INSERT INTO players (game_id, team_id, id, position, name) VALUES (?, ?, ?, ?, ?)",
        values: [player.game_id, player.team_id, player.id, player.position, player.name],
      })),
      ...rows.unlocks.map((unlock) => ({
        sql: `INSERT INTO team_unlocks (game_id, team_id, quest_id, type, duration_ms, count)
          VALUES (?, ?, ?, ?, ?, ?)`,
        values: [unlock.game_id, unlock.team_id, unlock.quest_id, unlock.type, unlock.duration_ms, unlock.count],
      })),
      ...rows.unlockQuests.map((quest) => ({
        sql: `INSERT INTO team_unlock_quests (game_id, team_id, quest_id, position, required_quest_id)
          VALUES (?, ?, ?, ?, ?)`,
        values: [quest.game_id, quest.team_id, quest.quest_id, quest.position, quest.required_quest_id],
      })),
    ]);
  }

  async delete(gameId: string): Promise<void> {
    await this.source.writeBatch([
      ...deleteTeams(gameId),
      { sql: "DELETE FROM games WHERE id = ?", values: [gameId] },
    ]);
  }
}

function deleteTeams(gameId: string): SqlStatement[] {
  return ["teams", "players", "team_unlocks", "team_unlock_quests"].map((table) => ({
    sql: `DELETE FROM ${table} WHERE game_id = ?`,
    values: [gameId],
  }));
}
