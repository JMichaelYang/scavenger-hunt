import type { AnswerDto } from "@scavenger-hunt/sdk";
import { createGame } from "../../../../server/test/e2e/support/create-game";
import type { LocalServer } from "../../../../server/test/e2e/support/local-server";
import { uploadFile } from "../../../../server/test/e2e/support/upload-file";

const PIXEL =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";

export async function createCancunGame(server: LocalServer) {
  const gameId = "beach-day";
  const [foxes, iguanas] = await createGame(server, gameId, {
    huntId: "cancun",
    teams: [
      { name: "Foxes", players: [{ id: "ana", name: "Ana" }, { id: "ben", name: "Ben" }] },
      { name: "Iguanas", players: [{ id: "cam", name: "Cam" }] },
    ],
  });
  if (!foxes || !iguanas) throw new Error("The game was created without its teams");
  const ben = { gameId, teamId: foxes.id, playerId: "ben" };
  const cam = { gameId, teamId: iguanas.id, playerId: "cam" };

  async function answer(param: typeof ben, questId: string, answer: AnswerDto) {
    const player = server.client.api.games[":gameId"].teams[":teamId"].players[":playerId"];
    const response = await player.answers.$post({
      param,
      json: { requestId: crypto.randomUUID(), questId, answer },
    });
    const sent = await response.json();
    if (!sent.ok) throw new Error(sent.reason);
  }

  return {
    gameId,
    link: `/play/${gameId}/${foxes.id}`,
    start: async () => {
      const response = await server.hostClient.api.host.games[":gameId"].start.$post({ param: { gameId }, json: {} });
      const started = await response.json();
      if (!started.ok) throw new Error(started.reason);
    },
    answerAsBen: (questId: string, text: string) => answer(ben, questId, { type: "text", text }),
    answerAsRival: (questId: string, text: string) => answer(cam, questId, { type: "text", text }),
    sendPhotoAsBen: async (questId: string) => {
      const mediaId = crypto.randomUUID();
      const bytes = Uint8Array.from(Buffer.from(PIXEL, "base64"));
      await uploadFile(server, ben, { mediaId, contentType: "image/png", bytes });
      await answer(ben, questId, { type: "media", media: [{ id: mediaId, kind: "photo" }] });
    },
    end: async () => {
      const response = await server.hostClient.api.host.games[":gameId"].end.$post({ param: { gameId }, json: {} });
      const ended = await response.json();
      if (!ended.ok) throw new Error(ended.reason);
    },
  };
}
