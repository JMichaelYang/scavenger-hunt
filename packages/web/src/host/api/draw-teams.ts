import type { PlayerDto } from "@scavenger-hunt/sdk";
import { createHostClient } from "./host-client";

export async function drawTeams(hostKey: string, draw: { players: PlayerDto[]; teamCount: number }) {
  const response = await createHostClient(hostKey)["team-draws"].$post({ json: draw });
  return response.json();
}
