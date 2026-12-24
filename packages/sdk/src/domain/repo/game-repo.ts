import type { Game } from "../entity/game";

export interface GameRepo {
  get(gameId: string): Promise<Game | undefined>;
  save(game: Game): Promise<void>;
}
