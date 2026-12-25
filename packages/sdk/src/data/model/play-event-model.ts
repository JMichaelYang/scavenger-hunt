import type { HostStatus, Media, PlayEvent, SubmittedAnswer } from "../../domain/entity/play-event";

export interface NewPlayEventRow {
  id: string;
  game_id: string;
  team_id: string;
  type: PlayEvent["type"];
  at: number;
  player_id: string | null;
  quest_id: string | null;
  hint_id: string | null;
  submission_id: string | null;
  status: HostStatus | null;
  answer_type: SubmittedAnswer["type"] | null;
  answer_text: string | null;
}

interface SubmittedTextRow extends NewPlayEventRow {
  type: "submitted";
  player_id: string;
  quest_id: string;
  answer_type: "text";
  answer_text: string;
}

interface SubmittedMediaRow extends NewPlayEventRow {
  type: "submitted";
  player_id: string;
  quest_id: string;
  answer_type: "media";
}

interface HintBoughtRow extends NewPlayEventRow {
  type: "hintBought";
  player_id: string;
  quest_id: string;
  hint_id: string;
}

interface QuestOpenedRow extends NewPlayEventRow {
  type: "questOpened";
  quest_id: string;
}

interface StatusChangedRow extends NewPlayEventRow {
  type: "statusChanged";
  submission_id: string;
  status: HostStatus;
}

export type PlayEventRow = SubmittedTextRow | SubmittedMediaRow | HintBoughtRow | QuestOpenedRow | StatusChangedRow;

export interface EventMediaRow {
  event_id: string;
  position: number;
  media_id: string;
  kind: Media["kind"];
}

export function toPlayEventRow(event: PlayEvent): NewPlayEventRow {
  const row: NewPlayEventRow = {
    id: event.id,
    game_id: event.gameId,
    team_id: event.teamId,
    type: event.type,
    at: event.at,
    player_id: null,
    quest_id: null,
    hint_id: null,
    submission_id: null,
    status: null,
    answer_type: null,
    answer_text: null,
  };
  switch (event.type) {
    case "submitted":
      return {
        ...row,
        player_id: event.playerId,
        quest_id: event.questId,
        answer_type: event.answer.type,
        answer_text: event.answer.type === "text" ? event.answer.text : null,
      };
    case "hintBought":
      return { ...row, player_id: event.playerId, quest_id: event.questId, hint_id: event.hintId };
    case "questOpened":
      return { ...row, quest_id: event.questId };
    case "statusChanged":
      return { ...row, submission_id: event.submissionId, status: event.status };
  }
}

export function toEventMediaRows(event: PlayEvent): EventMediaRow[] {
  if (event.type !== "submitted" || event.answer.type !== "media") return [];
  return event.answer.media.map((media, position) => ({
    event_id: event.id,
    position,
    media_id: media.id,
    kind: media.kind,
  }));
}

export function toPlayEvents(eventRows: PlayEventRow[], mediaRows: EventMediaRow[]): PlayEvent[] {
  const mediaByEvent = new Map<string, EventMediaRow[]>(eventRows.map((row) => [row.id, []]));
  for (const row of mediaRows) mediaByEvent.get(row.event_id)?.push(row);
  return eventRows.map((row) => toPlayEvent(row, mediaByEvent.get(row.id) ?? []));
}

function toPlayEvent(row: PlayEventRow, mediaRows: EventMediaRow[]): PlayEvent {
  const base = { id: row.id, gameId: row.game_id, teamId: row.team_id, at: row.at };
  switch (row.type) {
    case "submitted":
      return {
        ...base,
        type: row.type,
        playerId: row.player_id,
        questId: row.quest_id,
        answer: toSubmittedAnswer(row, mediaRows),
      };
    case "hintBought":
      return { ...base, type: row.type, playerId: row.player_id, questId: row.quest_id, hintId: row.hint_id };
    case "questOpened":
      return { ...base, type: row.type, questId: row.quest_id };
    case "statusChanged":
      return { ...base, type: row.type, submissionId: row.submission_id, status: row.status };
  }
}

function toSubmittedAnswer(row: SubmittedTextRow | SubmittedMediaRow, mediaRows: EventMediaRow[]): SubmittedAnswer {
  if (row.answer_type === "text") return { type: "text", text: row.answer_text };
  return { type: "media", media: mediaRows.map(({ media_id, kind }) => ({ id: media_id, kind })) };
}
