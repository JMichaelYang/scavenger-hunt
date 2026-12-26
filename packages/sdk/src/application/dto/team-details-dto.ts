import { getEndsAt } from "../../domain/entity/game";
import type { Game, Team } from "../../domain/entity/game";
import type { Hunt } from "../../domain/entity/hunt";
import { toPlayerDto } from "./player-dto";
import type { PlayerDto } from "./player-dto";

export interface TeamDetailsDto {
  id: string;
  name: string;
  players: PlayerDto[];
  huntId: string;
  huntName: string;
  startsAt?: number;
  endsAt?: number;
}

export function toTeamDetailsDto(hunt: Hunt, game: Game, team: Team): TeamDetailsDto {
  return {
    id: team.id,
    name: team.name,
    players: team.players.map(toPlayerDto),
    huntId: hunt.id,
    huntName: hunt.name,
    startsAt: game.startsAt,
    endsAt: getEndsAt(hunt, game),
  };
}
