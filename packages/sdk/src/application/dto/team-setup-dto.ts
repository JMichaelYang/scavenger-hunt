import type { Team } from "../../domain/entity/game";
import type { QuestUnlock } from "../../domain/entity/hunt";
import { fromPlayerDto } from "./player-dto";
import type { PlayerDto } from "./player-dto";

export interface TeamSetupDto {
  id: string;
  name: string;
  players: PlayerDto[];
  unlocks?: Record<string, QuestUnlock>;
}

export function fromTeamSetupDto(team: TeamSetupDto): Team {
  return {
    id: team.id,
    name: team.name,
    players: team.players.map(fromPlayerDto),
    unlocks: team.unlocks ?? {},
  };
}
