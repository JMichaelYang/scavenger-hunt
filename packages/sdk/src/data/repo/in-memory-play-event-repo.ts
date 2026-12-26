import type { PlayEvent } from "../../domain/entity/play-event";
import type { PlayEventRepo } from "../../application/repo/play-event-repo";

export class InMemoryPlayEventRepo implements PlayEventRepo {
  private readonly storedEvents = new Map<string, string>();

  async add(event: PlayEvent): Promise<void> {
    if (this.storedEvents.has(event.id)) return;
    this.storedEvents.set(event.id, JSON.stringify(event));
  }

  async list(gameId: string): Promise<PlayEvent[]> {
    return [...this.storedEvents.values()]
      .map((stored) => JSON.parse(stored) as PlayEvent)
      .filter((event) => event.gameId === gameId);
  }

  async deleteAll(gameId: string): Promise<void> {
    for (const { id } of await this.list(gameId)) this.storedEvents.delete(id);
  }
}
