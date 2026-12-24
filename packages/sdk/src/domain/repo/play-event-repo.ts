import type { PlayEvent } from "../entity/play-event";

export interface PlayEventRepo {
  add(event: PlayEvent): Promise<void>;
  list(gameId: string): Promise<PlayEvent[]>;
}
