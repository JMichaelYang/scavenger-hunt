import { expect, test } from "vitest";
import { createClock } from "./support/clock";
import { getOpenQuestIds, getValue } from "./support/results";
import { blueTeam, gameId, greenTeam, players, redTeam, setUpGame } from "./support/sample-game";
import { MINUTE_MS, sampleHunt } from "./support/sample-hunt";
import { createTestSdk } from "./support/storage";

const done = { ok: true, value: undefined };

test("the host looks through the hunts, draws teams, creates the game and starts it, and each team sees only its own first quest", async () => {
  const clock = createClock();
  let roll = 0;
  const shortHunt = { ...sampleHunt, id: "a-short-hunt", name: "Short Hunt", durationMs: 30 * MINUTE_MS, quests: [] };
  const sdk = createTestSdk({ hunts: [sampleHunt, shortHunt], now: clock.now, random: () => roll });
  const host = sdk.host({ gameId });
  const guests = ["Ana", "Ben", "Cleo", "Dev", "Eli", "Fay", "Gil"].map((name) => ({ id: name.toLowerCase(), name }));

  const afterAnyFirstQuest = { type: "afterQuests", questIds: ["first-red", "first-blue", "first-green"], count: 1 };
  expect(getValue(await sdk.listHunts())).toEqual([
    {
      id: "sample-hunt",
      name: "Sample Hunt",
      durationMs: 120 * MINUTE_MS,
      quests: [
        { id: "first-red", title: "Crimson Archway", type: "main", unlock: afterAnyFirstQuest },
        { id: "first-blue", title: "Cobalt Fountain", type: "main", unlock: afterAnyFirstQuest },
        { id: "first-green", title: "Emerald Greenhouse", type: "main", unlock: afterAnyFirstQuest },
        { id: "text", title: "Whispering Plaque", type: "main", unlock: afterAnyFirstQuest },
        {
          id: "media",
          title: "Upside-Down Postcard",
          type: "main",
          unlock: { type: "afterQuests", questIds: ["text"] },
        },
        {
          id: "timed",
          title: "Midnight Lighthouse",
          type: "bonus",
          unlock: { type: "afterGameStart", durationMs: 30 * MINUTE_MS },
        },
        {
          id: "finale",
          title: "Champagne Carousel",
          type: "main",
          unlock: { type: "afterQuests", questIds: ["media", "timed"] },
        },
      ],
    },
    { id: "a-short-hunt", name: "Short Hunt", durationMs: 30 * MINUTE_MS, quests: [] },
  ]);

  const firstDraw = getValue(host.drawTeams({ players: guests, teamCount: 3 }));
  roll = 0.99;
  const drawn = getValue(host.drawTeams({ players: guests, teamCount: 3 }));
  expect(drawn).not.toEqual(firstDraw);
  for (const draw of [firstDraw, drawn]) {
    expect(draw.map((team) => team.length).sort()).toEqual([2, 2, 3]);
    expect(draw.flat()).toHaveLength(guests.length);
    expect(draw.flat()).toEqual(expect.arrayContaining(guests));
  }

  expect(getValue(await sdk.listGames())).toEqual([]);
  const teams = [redTeam, blueTeam, greenTeam].map((team, index) => ({ ...team, players: drawn[index] ?? [] }));
  expect(await host.createGame({ huntId: sampleHunt.id, teams })).toEqual(done);
  const newGame = { id: gameId, huntId: sampleHunt.id, huntName: "Sample Hunt" };
  expect(getValue(await sdk.listGames())).toEqual([newGame]);
  for (const { id, name, players: teammates } of teams) {
    const link = getValue(await sdk.getTeam({ gameId, teamId: id }));
    expect(link).toEqual({ id, name, players: teammates, huntId: sampleHunt.id, huntName: "Sample Hunt" });
    expect(await getOpenQuestIds(sdk.player({ gameId, teamId: id, playerId: teammates[0]?.id ?? "" }))).toEqual([]);
  }

  const secondGame = { ...newGame, id: "a-second-game" };
  expect(await sdk.host({ gameId: secondGame.id }).createGame({ huntId: sampleHunt.id, teams })).toEqual(done);
  expect(getValue(await sdk.listGames())).toEqual([secondGame, newGame]);

  expect(await host.startGame()).toEqual(done);
  expect(getValue(await sdk.listGames())).toEqual([
    secondGame,
    { ...newGame, startsAt: clock.now(), endsAt: clock.now() + sampleHunt.durationMs },
  ]);
  for (const { id, players: teammates } of teams) {
    const player = sdk.player({ gameId, teamId: id, playerId: teammates[0]?.id ?? "" });
    expect(await getOpenQuestIds(player)).toEqual([`first-${id}`]);
    expect(getValue(await sdk.getTeam({ gameId, teamId: id }))).toMatchObject({
      startsAt: clock.now(),
      endsAt: clock.now() + sampleHunt.durationMs,
    });
  }
});

test("the host schedules the game for later and nothing opens until then", async () => {
  const { sdk, host, clock } = await setUpGame();
  const startsAt = clock.now() + 60 * MINUTE_MS;

  expect(await host.startGame({ startsAt })).toEqual(done);
  expect(getValue(await sdk.getTeam({ gameId, teamId: "red" }))).toMatchObject({ startsAt });

  clock.advance(60 * MINUTE_MS - 1);
  expect(await getOpenQuestIds(sdk.player(players.ruby))).toEqual([]);
  expect(await getOpenQuestIds(sdk.player(players.bella))).toEqual([]);

  clock.advance(1);
  expect(await getOpenQuestIds(sdk.player(players.ruby))).toEqual(["first-red"]);
  expect(await getOpenQuestIds(sdk.player(players.bella))).toEqual(["first-blue"]);
});

test("the host makes mistakes while setting up and starting, and still ends up with a working game", async () => {
  const clock = createClock();
  const brokenHunt = { ...sampleHunt, id: "broken-hunt", durationMs: 0 };
  const sdk = createTestSdk({ hunts: [sampleHunt, brokenHunt], now: clock.now, fileStorage: undefined });
  const host = sdk.host({ gameId });
  const teams = [redTeam, blueTeam];

  expect(host.drawTeams({ players: redTeam.players, teamCount: 3 })).toEqual({ ok: false, reason: "invalidTeamCount" });

  expect(await host.createGame({ huntId: "missing-hunt", teams })).toEqual({ ok: false, reason: "huntNotFound" });
  expect(await host.createGame({ huntId: brokenHunt.id, teams })).toEqual({ ok: false, reason: "invalidHunt" });
  const stuckTeam = { ...blueTeam, unlocks: {} };
  expect(await host.createGame({ huntId: sampleHunt.id, teams: [redTeam, stuckTeam] })).toEqual({
    ok: false,
    reason: "invalidTeams",
  });
  expect(await sdk.getTeam({ gameId, teamId: "red" })).toEqual({ ok: false, reason: "gameNotFound" });

  expect(await host.createGame({ huntId: sampleHunt.id, teams })).toEqual(done);
  expect(await host.createGame({ huntId: sampleHunt.id, teams: [greenTeam] })).toEqual({
    ok: false,
    reason: "gameAlreadyExists",
  });
  expect(getValue(await sdk.getTeam({ gameId, teamId: "red" }))).toMatchObject({ name: "Red Team" });
  expect(await sdk.getTeam({ gameId, teamId: "green" })).toEqual({ ok: false, reason: "teamNotFound" });

  expect(await host.startGame({ startsAt: clock.now() - 1 })).toEqual({ ok: false, reason: "startInPast" });
  expect(await getOpenQuestIds(sdk.player(players.ruby))).toEqual([]);

  const startsAt = clock.now();
  expect(await host.startGame()).toEqual(done);
  clock.advance(5 * MINUTE_MS);
  expect(await host.startGame()).toEqual({ ok: false, reason: "alreadyStarted" });
  expect(getValue(await sdk.getTeam({ gameId, teamId: "red" }))).toMatchObject({ startsAt });
  expect(await getOpenQuestIds(sdk.player(players.ruby))).toEqual(["first-red"]);
  await expect(sdk.player(players.ruby).startUpload({ mediaId: "photo-1", contentType: "image/jpeg" })).rejects.toThrow(
    "fileStorage",
  );
});

test("a player follows broken team links, then opens the right one", async () => {
  const { sdk } = await setUpGame();

  expect(await sdk.getTeam({ gameId: "missing-game", teamId: "red" })).toEqual({ ok: false, reason: "gameNotFound" });
  expect(await sdk.getTeam({ gameId, teamId: "missing-team" })).toEqual({ ok: false, reason: "teamNotFound" });

  expect(getValue(await sdk.getTeam({ gameId, teamId: "red" }))).toMatchObject({
    name: "Red Team",
    players: redTeam.players,
  });
});
