import type { Player } from "../../domain/entity/game";
import type { TeamDetails } from "../../domain/usecase/get-team-usecase";

export interface TeamDetailsDto {
  id: string;
  name: string;
  players: PlayerDto[];
  huntName: string;
  startsAt?: number;
  endsAt?: number;
}

export interface PlayerDto {
  id: string;
  name: string;
}

export function toTeamDetailsDto(team: TeamDetails): TeamDetailsDto {
  return {
    id: team.id,
    name: team.name,
    players: team.players.map(toPlayerDto),
    huntName: team.huntName,
    startsAt: team.startsAt,
    endsAt: team.endsAt,
  };
}

export function toPlayerDto(player: Player): PlayerDto {
  return { id: player.id, name: player.name };
}
