import type { Game } from "../../domain/entity/game";
import type { GameRepo } from "../../application/repo/game-repo";

export class InMemoryGameRepo implements GameRepo {
  private readonly storedGames = new Map<string, string>();

  async get(gameId: string): Promise<Game | undefined> {
    const stored = this.storedGames.get(gameId);
    return stored === undefined ? undefined : (JSON.parse(stored) as Game);
  }

  async list(): Promise<Game[]> {
    return [...this.storedGames.values()].reverse().map((stored) => JSON.parse(stored) as Game);
  }

  async save(game: Game): Promise<void> {
    this.storedGames.set(game.id, JSON.stringify(game));
  }

  async delete(gameId: string): Promise<void> {
    this.storedGames.delete(gameId);
  }
}
