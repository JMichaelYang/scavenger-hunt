import { getEndsAt } from "../../domain/entity/game";
import type { Game, Team } from "../../domain/entity/game";
import type { Hunt } from "../../domain/entity/hunt";
import { toPlayerDto } from "./player-dto";
import type { PlayerDto } from "./player-dto";
import type { TeamProgressDto } from "./team-progress-dto";

export interface GameOverviewDto {
  id: string;
  huntId: string;
  startsAt?: number;
  endsAt?: number;
  teams: TeamOverviewDto[];
}

export interface TeamOverviewDto {
  id: string;
  name: string;
  players: PlayerDto[];
  progress: TeamProgressDto;
}

export function toGameOverviewDto(hunt: Hunt, game: Game, teams: TeamOverviewDto[]): GameOverviewDto {
  return {
    id: game.id,
    huntId: game.huntId,
    startsAt: game.startsAt,
    endsAt: getEndsAt(hunt, game),
    teams,
  };
}

export function toTeamOverviewDto(team: Team, progress: TeamProgressDto): TeamOverviewDto {
  return { id: team.id, name: team.name, players: team.players.map(toPlayerDto), progress };
}
