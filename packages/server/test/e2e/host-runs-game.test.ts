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

test("a host runs a game from drawing teams to the final standings", async () => {
  const host = server.hostClient.api.host;
  const game = host.games[":gameId"];
  const player = server.client.api.games[":gameId"].teams[":teamId"].players[":playerId"];
  const param = { gameId: "birthday" };

  const hunts = await (await host.hunts.$get()).json();
  if (!hunts.ok) throw new Error("The hunts could not be listed");
  expect(hunts.value).toContainEqual({
    id: "practice",
    name: "Practice Hunt",
    durationMs: 60 * 60_000,
    quests: [
      { id: "photo", title: "Say Cheese", type: "main", unlock: { type: "atStart" } },
      { id: "riddle", title: "Good Beginnings", type: "main", unlock: { type: "atStart" } },
      {
        id: "finale",
        title: "Victory Pose",
        type: "main",
        unlock: { type: "afterQuests", questIds: ["photo", "riddle"] },
      },
    ],
  });

  const players = ["Ana", "Ben", "Cleo", "Dev"].map((name) => ({ id: name.toLowerCase(), name }));
  const drawn = await (await host["team-draws"].$post({ json: { players, teamCount: 2 } })).json();
  if (!drawn.ok) throw new Error(drawn.reason);
  expect(drawn.value.map((team) => team.length)).toEqual([2, 2]);
  expect(drawn.value.flat()).toHaveLength(players.length);
  expect(drawn.value.flat()).toEqual(expect.arrayContaining(players));

  const [foxPlayers = [], owlPlayers = []] = drawn.value;
  const teams = await createGame(server, param.gameId, {
    huntId: "practice",
    teams: [
      { name: "Foxes", players: foxPlayers },
      { name: "Owls", players: owlPlayers },
    ],
  });
  const started = await game.start.$post({ param, json: {} });
  expect(await started.json()).toEqual({ ok: true });

  const listedForPlayer = await server.client.api.host.games.$get();
  expect(listedForPlayer.status).toBe(401);
  const huntsForPlayer = await server.client.api.host.hunts.$get();
  expect(huntsForPlayer.status).toBe(401);
  const listed = await host.games.$get();
  const times = { startsAt: expect.any(Number), endsAt: expect.any(Number) };
  expect(await listed.json()).toEqual({
    ok: true,
    value: [{ id: param.gameId, huntId: "practice", huntName: "Practice Hunt", ...times }],
  });

  const [foxesId = "", owlsId = ""] = teams.map(({ id }) => id);
  const fox = { ...param, teamId: foxesId, playerId: foxPlayers[0]?.id ?? "" };
  const owl = { ...param, teamId: owlsId, playerId: owlPlayers[0]?.id ?? "" };

  const opened = await game.quests.$post({
    param,
    json: { requestId: "open-finale", teamId: foxesId, questId: "finale" },
  });
  expect(await opened.json()).toEqual({ ok: true });

  const foxPhoto = { mediaId: "fox-pose", contentType: "image/jpeg", bytes: new Uint8Array([0xff, 0xd8, 0x01]) };
  const owlPhoto = { mediaId: "owl-faces", contentType: "image/png", bytes: new Uint8Array([0x89, 0x50, 0x02]) };
  const sendPhoto = async (sender: typeof fox, questId: string, photo: typeof foxPhoto) => {
    await uploadFile(server, sender, photo);
    const sent = await player.answers.$post({
      param: sender,
      json: {
        requestId: `send-${photo.mediaId}`,
        questId,
        answer: { type: "media", media: [{ id: photo.mediaId, kind: "photo" }] },
      },
    });
    expect(await sent.json()).toEqual({ ok: true, value: { status: "accepted" } });
  };
  await sendPhoto(fox, "finale", foxPhoto);
  await sendPhoto(owl, "photo", owlPhoto);

  const getFoxesProgress = async () => {
    const overview = await (await game.$get({ param })).json();
    if (!overview.ok) throw new Error(overview.reason);
    expect(overview.value.teams.map(({ name }) => name)).toEqual(["Foxes", "Owls"]);
    return overview.value.teams[0]?.progress;
  };
  const foxMedia = { type: "media", media: [{ id: foxPhoto.mediaId, kind: "photo" }] };
  expect(await getFoxesProgress()).toMatchObject({
    submissions: [{ id: "send-fox-pose", questId: "finale", answer: foxMedia, status: "accepted" }],
    score: 30,
  });

  const hostMedia = await game.media[":teamId"][":mediaId"].$get({
    param: { ...param, teamId: foxesId, mediaId: foxPhoto.mediaId },
  });
  await expectFile(await hostMedia.json(), foxPhoto);

  const turnedDown = await game["submission-statuses"].$post({
    param,
    json: { requestId: "turn-down-pose", submissionId: "send-fox-pose", status: "disqualified" },
  });
  expect(await turnedDown.json()).toEqual({ ok: true });
  expect(await getFoxesProgress()).toMatchObject({
    submissions: [{ id: "send-fox-pose", status: "disqualified" }],
    score: 0,
  });

  const tooEarly = await player.standings.$get({ param: fox });
  expect(await tooEarly.json()).toEqual({ ok: false, reason: "gameNotOver" });

  const deletedTooEarly = await game.$delete({ param });
  expect(await deletedTooEarly.json()).toEqual({ ok: false, reason: "gameRunning" });

  const ended = await game.end.$post({ param, json: {} });
  expect(await ended.json()).toEqual({ ok: true });

  const standings = await player.standings.$get({ param: fox });
  expect(await standings.json()).toEqual({
    ok: true,
    value: [
      { place: 1, teamId: owlsId, teamName: "Owls", score: 10 },
      { place: 2, teamId: foxesId, teamName: "Foxes", score: 0 },
    ],
  });

  const gallery = await player.gallery.$get({ param: fox });
  expect(await gallery.json()).toEqual({
    ok: true,
    value: [
      { teamId: foxesId, teamName: "Foxes", media: [] },
      { teamId: owlsId, teamName: "Owls", media: [{ id: owlPhoto.mediaId, kind: "photo" }] },
    ],
  });

  const otherTeamMedia = await player.media[":ownerTeamId"][":mediaId"].$get({
    param: { ...fox, ownerTeamId: owlsId, mediaId: owlPhoto.mediaId },
  });
  const owlFile = await otherTeamMedia.json();
  await expectFile(owlFile, owlPhoto);

  const deleted = await game.$delete({ param });
  expect(await deleted.json()).toEqual({ ok: true });
  const teamLink = await server.client.api.games[":gameId"].teams[":teamId"].$get({ param: fox });
  expect(await teamLink.json()).toEqual({ ok: false, reason: "gameNotFound" });
  const listedAfterDelete = await host.games.$get();
  expect(await listedAfterDelete.json()).toEqual({ ok: true, value: [] });
  if (!owlFile.ok) throw new Error(owlFile.reason);
  expect((await fetch(owlFile.value.url)).status).toBe(404);
});

async function expectFile(
  result: { ok: true; value: { url: string } } | { ok: false; reason: string },
  file: { contentType: string; bytes: Uint8Array },
) {
  if (!result.ok) throw new Error(result.reason);
  const viewed = await fetch(result.value.url);
  expect(viewed.headers.get("Content-Type")).toBe(file.contentType);
  expect(await viewed.bytes()).toEqual(file.bytes);
}
