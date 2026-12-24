import type { Player } from "../../domain/entity/game";

export interface PlayerDto {
  id: string;
  name: string;
}

export function toPlayerDto(player: Player): PlayerDto {
  return { id: player.id, name: player.name };
}

export function fromPlayerDto(player: PlayerDto): Player {
  return { id: player.id, name: player.name };
}
