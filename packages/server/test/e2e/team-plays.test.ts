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

  const param = { gameId: "birthday" };
  const newGame = {
    huntId: "practice",
    teams: [
      { name: "Foxes", players: [{ id: "ana", name: "Ana" }, { id: "ben", name: "Ben" }] },
      { name: "Owls", players: [{ id: "cleo", name: "Cleo" }] },
    ],
  };

  const wrongKey = await server.client.api.host.games[":gameId"].$post(
    { param, json: newGame },
    { headers: { Authorization: "Bearer wrong-key" } },
  );
  expect(wrongKey.status).toBe(401);

  const malformedGame = await server.hostClient.api.host.games[":gameId"].$post({
    param,
    json: { huntId: "practice", teams: [{ name: "Foxes" }] } as never,
  });
  expect(malformedGame.status).toBe(400);
  expect(await malformedGame.json()).toEqual({ error: expect.stringContaining("teams.0.players") });

  const created = await (await server.hostClient.api.host.games[":gameId"].$post({ param, json: newGame })).json();
  if (!created.ok) throw new Error(created.reason);
  expect(created.value.teams).toEqual([
    { id: expect.any(String), name: "Foxes" },
    { id: expect.any(String), name: "Owls" },
  ]);

  const started = await server.hostClient.api.host.games[":gameId"].start.$post({ param, json: {} });
  expect(await started.json()).toEqual({ ok: true });

  const teamId = created.value.teams[0]?.id ?? "";
  const team = await server.client.api.games[":gameId"].teams[":teamId"].$get({ param: { ...param, teamId } });
  expect(await team.json()).toMatchObject({
    ok: true,
    value: { name: "Foxes", players: [{ name: "Ana" }, { name: "Ben" }], startsAt: expect.any(Number) },
  });
});
