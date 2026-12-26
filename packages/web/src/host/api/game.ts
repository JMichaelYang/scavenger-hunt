import { createHostClient } from "./host-client";

export async function getOverview(hostKey: string, gameId: string) {
  const response = await openGame(hostKey).$get({ param: toParam(gameId) });
  return response.json();
}

export async function startGame(hostKey: string, gameId: string, startsAt?: number) {
  const response = await openGame(hostKey).start.$post({ param: toParam(gameId), json: { startsAt } });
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
