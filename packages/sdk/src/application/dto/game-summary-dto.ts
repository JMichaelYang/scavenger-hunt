import { getEndsAt } from "../../domain/entity/game";
import type { Game } from "../../domain/entity/game";
import type { Hunt } from "../../domain/entity/hunt";

export interface GameSummaryDto {
  id: string;
  huntId: string;
  huntName?: string;
  startsAt?: number;
  endsAt?: number;
}

export function toGameSummaryDto(hunt: Hunt | undefined, game: Game): GameSummaryDto {
  return {
    id: game.id,
    huntId: game.huntId,
    huntName: hunt?.name,
    startsAt: game.startsAt,
    endsAt: hunt ? getEndsAt(hunt, game) : game.endsAt,
  };
}
