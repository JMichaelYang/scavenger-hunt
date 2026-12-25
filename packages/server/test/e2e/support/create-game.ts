import type { InferRequestType } from "hono/client";
import type { LocalServer } from "./local-server";

type NewGame = InferRequestType<LocalServer["hostClient"]["api"]["host"]["games"][":gameId"]["$post"]>["json"];

export async function createGame(server: LocalServer, gameId: string, newGame: NewGame) {
  const response = await server.hostClient.api.host.games[":gameId"].$post({ param: { gameId }, json: newGame });
  const created = await response.json();
  if (!created.ok) throw new Error(created.reason);
  return created.value.teams;
}
