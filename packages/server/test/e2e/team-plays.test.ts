import { afterEach, beforeEach, expect, test } from "vitest";
import { startLocalServer } from "./support/local-server";
import type { LocalServer } from "./support/local-server";

let server: LocalServer;

beforeEach(async () => {
  server = await startLocalServer();
});

afterEach(() => server.stop());

test("a team plays a game from its link", async () => {
  const mistypedLink = await server.client.api.games[":gameId"].teams[":teamId"].$get({
    param: { gameId: "no-such-game", teamId: "no-such-team" },
  });
  expect(mistypedLink.status).toBe(200);
  expect(await mistypedLink.json()).toEqual({ ok: false, reason: "gameNotFound" });
});
