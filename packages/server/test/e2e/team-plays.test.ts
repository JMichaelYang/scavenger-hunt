import { afterEach, beforeEach, expect, test } from "vitest";
import { createGame } from "./support/create-game";
import { startLocalServer } from "./support/local-server";
import type { LocalServer } from "./support/local-server";
import { uploadFile } from "./support/upload-file";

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

  const teams = await createGame(server, param.gameId, newGame);
  expect(teams).toEqual([
    { id: expect.any(String), name: "Foxes" },
    { id: expect.any(String), name: "Owls" },
  ]);

  const started = await server.hostClient.api.host.games[":gameId"].start.$post({ param, json: {} });
  expect(await started.json()).toEqual({ ok: true });

  const teamId = teams[0]?.id ?? "";
  const page = await fetch(`${server.origin}/play/${param.gameId}/${teamId}`);
  expect(page.status).toBe(200);
  expect(page.headers.get("Content-Type")).toContain("text/html");

  const unknownRoute = await fetch(`${server.origin}/api/no-such-route`);
  expect(unknownRoute.status).toBe(404);
  expect(await unknownRoute.json()).toEqual({ error: "Not found" });

  const team = await server.client.api.games[":gameId"].teams[":teamId"].$get({ param: { ...param, teamId } });
  expect(await team.json()).toMatchObject({
    ok: true,
    value: { name: "Foxes", players: [{ name: "Ana" }, { name: "Ben" }], startsAt: expect.any(Number) },
  });

  const player = server.client.api.games[":gameId"].teams[":teamId"].players[":playerId"];
  const ana = { ...param, teamId, playerId: "ana" };
  const atStart = await (await player.progress.$get({ param: ana })).json();
  expect(atStart).toMatchObject({
    ok: true,
    value: { openQuests: [{ id: "photo" }, { id: "riddle" }], submissions: [], score: 0 },
  });

  const wrongAnswer = await player.answers.$post({
    param: ana,
    json: { requestId: "riddle-1", questId: "riddle", answer: { type: "text", text: "laugh" } },
  });
  expect(await wrongAnswer.json()).toEqual({ ok: true, value: { status: "incorrect" } });

  const hint = await player.hints.$post({
    param: ana,
    json: { requestId: "hint-1", questId: "riddle", hintId: "riddle-hint-1" },
  });
  expect(await hint.json()).toMatchObject({ ok: true, value: { text: expect.stringContaining("first letter") } });

  const rightAnswer = await player.answers.$post({
    param: ana,
    json: { requestId: "riddle-2", questId: "riddle", answer: { type: "text", text: "smile" } },
  });
  expect(await rightAnswer.json()).toEqual({ ok: true, value: { status: "accepted" } });

  const photo = { mediaId: "silly-faces", contentType: "image/jpeg", bytes: new Uint8Array([0xff, 0xd8, 0xff, 0xd9]) };
  await uploadFile(server, ana, photo);

  const sendPhoto = () =>
    player.answers.$post({
      param: ana,
      json: {
        requestId: "photo-1",
        questId: "photo",
        answer: { type: "media", media: [{ id: photo.mediaId, kind: "photo" }] },
      },
    });
  const sent = await sendPhoto();
  expect(await sent.json()).toEqual({ ok: true, value: { status: "accepted" } });
  const retried = await sendPhoto();
  expect(await retried.json()).toEqual({ ok: true, value: { status: "accepted" } });

  const media = await player.media[":ownerTeamId"][":mediaId"].$get({
    param: { ...ana, ownerTeamId: teamId, mediaId: photo.mediaId },
  });
  const viewable = await media.json();
  if (!viewable.ok) throw new Error(viewable.reason);
  const viewed = await fetch(viewable.value.url);
  expect(viewed.headers.get("Content-Type")).toBe(photo.contentType);
  expect(await viewed.bytes()).toEqual(photo.bytes);

  const afterPhoto = await (await player.progress.$get({ param: ana })).json();
  if (!afterPhoto.ok) throw new Error(afterPhoto.reason);
  expect(afterPhoto.value.openQuests.map(({ id }) => id)).toContain("finale");
  expect(afterPhoto.value.submissions.map(({ id }) => id)).toEqual(["riddle-1", "riddle-2", "photo-1"]);
  expect(afterPhoto.value.score).toBe(28);

  const trip = { gameId: "trip" };
  const [travellers] = await createGame(server, trip.gameId, { ...newGame, huntId: "cancun-demo" });
  await server.hostClient.api.host.games[":gameId"].start.$post({ param: trip, json: {} });
  const tripProgress = await player.progress.$get({
    param: { ...trip, teamId: travellers?.id ?? "", playerId: "ana" },
  });
  const onTrip = await tripProgress.json();
  if (!onTrip.ok) throw new Error(onTrip.reason);
  const [picture] = onTrip.value.openQuests.flatMap(({ images }) => images);
  const shown = await fetch(new URL(picture ?? "", server.origin));
  expect(shown.headers.get("Content-Type")).toContain("image/svg+xml");
});
