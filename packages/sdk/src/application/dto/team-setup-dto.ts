import type { Team } from "../../domain/entity/game";
import { fromQuestUnlockDto } from "./hunt-setup-dto";
import type { QuestUnlockDto } from "./hunt-setup-dto";
import { fromPlayerDto } from "./player-dto";
import type { PlayerDto } from "./player-dto";

export interface TeamSetupDto {
  id: string;
  name: string;
  players: PlayerDto[];
  unlocks?: Record<string, QuestUnlockDto>;
}

export function fromTeamSetupDto(team: TeamSetupDto): Team {
  return {
    id: team.id,
    name: team.name,
    players: team.players.map(fromPlayerDto),
    unlocks: Object.fromEntries(
      Object.entries(team.unlocks ?? {}).map(([questId, unlock]) => [questId, fromQuestUnlockDto(unlock)]),
    ),
  };
}
