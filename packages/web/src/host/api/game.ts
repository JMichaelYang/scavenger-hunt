import type { TeamSetupDto } from "@scavenger-hunt/sdk";
import { createHostClient } from "./host-client";

export type NewTeam = Omit<TeamSetupDto, "id">;

export async function getOverview(hostKey: string, gameId: string) {
  const response = await openGame(hostKey).$get({ param: toParam(gameId) });
  return response.json();
}

export async function createGame(hostKey: string, gameId: string, game: { huntId: string; teams: NewTeam[] }) {
  const response = await openGame(hostKey).$post({ param: toParam(gameId), json: game });
  return response.json();
}

export async function startGame(hostKey: string, gameId: string, startsAt?: number) {
  const response = await openGame(hostKey).start.$post({ param: toParam(gameId), json: { startsAt } });
  return response.json();
}

export async function changeEnd(hostKey: string, gameId: string, endsAt?: number) {
  const response = await openGame(hostKey).end.$post({ param: toParam(gameId), json: { endsAt } });
  return response.json();
}

export async function deleteGame(hostKey: string, gameId: string) {
  const response = await openGame(hostKey).$delete({ param: toParam(gameId) });
  return response.json();
}

function openGame(hostKey: string) {
  return createHostClient(hostKey).games[":gameId"];
}

function toParam(gameId: string) {
  return { gameId: encodeURIComponent(gameId) };
}
