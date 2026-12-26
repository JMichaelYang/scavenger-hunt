import type { PlayEvent } from "../../domain/entity/play-event";

export interface PlayEventRepo {
  add(event: PlayEvent): Promise<void>;
  list(gameId: string): Promise<PlayEvent[]>;
  deleteAll(gameId: string): Promise<void>;
}
