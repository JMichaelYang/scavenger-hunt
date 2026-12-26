import type { AnswerDto } from "@scavenger-hunt/sdk";
import type { LocalServer } from "../../../../server/test/e2e/support/local-server";
import { uploadFile } from "../../../../server/test/e2e/support/upload-file";

export const PIXEL = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
  "base64",
);

export async function joinCancunGame(server: LocalServer, teamLink: string, playerName: string) {
  const [gameId = "", teamId = ""] = new URL(teamLink).pathname.split("/").slice(2);
  const teamRoute = server.client.api.games[":gameId"].teams[":teamId"];
  const team = await (await teamRoute.$get({ param: { gameId, teamId } })).json();
  if (!team.ok) throw new Error(team.reason);
  const player = team.value.players.find(({ name }) => name === playerName);
  if (!player) throw new Error(`${playerName} isn’t on this team`);
  const param = { gameId, teamId, playerId: player.id };

  async function answer(questId: string, answer: AnswerDto) {
    const response = await teamRoute.players[":playerId"].answers.$post({
      param,
      json: { requestId: crypto.randomUUID(), questId, answer },
    });
    const sent = await response.json();
    if (!sent.ok) throw new Error(sent.reason);
  }

  return {
    sendText: (questId: string, text: string) => answer(questId, { type: "text", text }),
    sendPhoto: async (questId: string) => {
      const mediaId = crypto.randomUUID();
      const bytes = Uint8Array.from(PIXEL);
      await uploadFile(server, param, { mediaId, contentType: "image/png", bytes });
      await answer(questId, { type: "media", media: [{ id: mediaId, kind: "photo" }] });
    },
  };
}
