import type { Game } from "../../domain/entity/game";

export interface GameRepo {
  get(gameId: string): Promise<Game | undefined>;
  list(): Promise<Game[]>;
  save(game: Game): Promise<void>;
  delete(gameId: string): Promise<void>;
}
