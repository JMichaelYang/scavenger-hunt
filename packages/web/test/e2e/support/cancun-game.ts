import { createGame } from "../../../../server/test/e2e/support/create-game";
import type { LocalServer } from "../../../../server/test/e2e/support/local-server";

export async function createCancunGame(server: LocalServer) {
  const gameId = "beach-day";
  const [team] = await createGame(server, gameId, {
    huntId: "cancun",
    teams: [{ name: "Foxes", players: [{ id: "ana", name: "Ana" }, { id: "ben", name: "Ben" }] }],
  });
  if (!team) throw new Error("The game was created without a team");

  return {
    gameId,
    link: `/play/${gameId}/${team.id}`,
    start: async () => {
      const response = await server.hostClient.api.host.games[":gameId"].start.$post({ param: { gameId }, json: {} });
      const started = await response.json();
      if (!started.ok) throw new Error(started.reason);
    },
    answerAsBen: async (questId: string, text: string) => {
      const player = server.client.api.games[":gameId"].teams[":teamId"].players[":playerId"];
      const response = await player.answers.$post({
        param: { gameId, teamId: team.id, playerId: "ben" },
        json: { requestId: crypto.randomUUID(), questId, answer: { type: "text", text } },
      });
      const sent = await response.json();
      if (!sent.ok) throw new Error(sent.reason);
    },
    end: async () => {
      const response = await server.hostClient.api.host.games[":gameId"].end.$post({ param: { gameId }, json: {} });
      const ended = await response.json();
      if (!ended.ok) throw new Error(ended.reason);
    },
  };
}
