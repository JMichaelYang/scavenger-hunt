import type { PlayEvent } from "../../domain/entity/play-event";
import type { PlayEventRepo } from "../../application/repo/play-event-repo";
import type { D1Source, SqlStatement } from "../source/d1-source";
import { toEventMediaRows, toPlayEventRow, toPlayEvents } from "../model/play-event-model";
import type { EventMediaRow, NewPlayEventRow, PlayEventRow } from "../model/play-event-model";

export class D1PlayEventRepo implements PlayEventRepo {
  private readonly source: D1Source;

  constructor(source: D1Source) {
    this.source = source;
  }

  async add(event: PlayEvent): Promise<void> {
    await this.source.writeBatch([
      ...toEventMediaRows(event).map(insertMediaOfNewEvent),
      insertEvent(toPlayEventRow(event)),
    ]);
  }

  async list(gameId: string): Promise<PlayEvent[]> {
    const [eventRows, mediaRows] = await this.source.readBatch<[PlayEventRow, EventMediaRow]>([
      selectEvents(gameId),
      selectMedia(gameId),
    ]);
    return toPlayEvents(eventRows, mediaRows);
  }

  async deleteAll(gameId: string): Promise<void> {
    const values = [gameId];
    await this.source.writeBatch([
      {
        sql: "DELETE FROM event_media WHERE event_id IN (SELECT id FROM play_events WHERE game_id = ?)",
        values,
      },
      { sql: "DELETE FROM play_events WHERE game_id = ?", values },
    ]);
  }
}

function insertMediaOfNewEvent(row: EventMediaRow): SqlStatement {
  return {
    sql: `
      INSERT INTO event_media (event_id, position, media_id, kind)
      SELECT ?, ?, ?, ?
      WHERE NOT EXISTS (SELECT 1 FROM play_events WHERE id = ?)
    `,
    values: [row.event_id, row.position, row.media_id, row.kind, row.event_id],
  };
}

function insertEvent(row: NewPlayEventRow): SqlStatement {
  return {
    sql: `
      INSERT INTO play_events (
        id, game_id, team_id, type, at, player_id, quest_id, hint_id, submission_id, status, answer_type, answer_text
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT (id) DO NOTHING
    `,
    values: [
      row.id,
      row.game_id,
      row.team_id,
      row.type,
      row.at,
      row.player_id,
      row.quest_id,
      row.hint_id,
      row.submission_id,
      row.status,
      row.answer_type,
      row.answer_text,
    ],
  };
}

function selectEvents(gameId: string): SqlStatement {
  return {
    sql: `
      SELECT
        id, game_id, team_id, type, at, player_id, quest_id, hint_id, submission_id, status, answer_type, answer_text
      FROM play_events
      WHERE game_id = ?
      ORDER BY position
    `,
    values: [gameId],
  };
}

function selectMedia(gameId: string): SqlStatement {
  return {
    sql: `
      SELECT event_media.event_id, event_media.position, event_media.media_id, event_media.kind
      FROM event_media
      JOIN play_events ON play_events.id = event_media.event_id
      WHERE play_events.game_id = ?
      ORDER BY event_media.position
    `,
    values: [gameId],
  };
}
