import { client } from "./client";

export async function getTeam(gameId: string, teamId: string) {
  const response = await client.api.games[":gameId"].teams[":teamId"].$get({ param: { gameId, teamId } });
  return response.json();
}
