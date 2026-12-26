import { createGame } from "../../../../server/test/e2e/support/create-game";
import type { LocalServer } from "../../../../server/test/e2e/support/local-server";

export async function createCancunGame(server: LocalServer) {
  const gameId = "beach-day";
  const [team] = await createGame(server, gameId, {
    huntId: "cancun",
    teams: [{ name: "Foxes", players: [{ id: "ana", name: "Ana" }, { id: "ben", name: "Ben" }] }],
  });
  if (!team) throw new Error("The game was created without a team");

  return { gameId, teamId: team.id, link: `/play/${gameId}/${team.id}` };
}
