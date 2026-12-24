import { describe, expect, test } from "vitest";
import { createSdk } from "../../src/index";
import type { PlayerClient } from "../../src/index";
import { blueTeam, gameId, greenTeam, players, redTeam, setUpGame } from "./support/sample-game";
import { MINUTE_MS, sampleHunt } from "./support/sample-hunt";

async function getOpenQuestIds(player: PlayerClient): Promise<string[]> {
  const progress = await player.getProgress();
  if (!progress.ok) throw new Error(`Progress was refused: ${progress.reason}`);
  return progress.value.openQuests.map(({ id }) => id);
}

describe("happy paths", () => {
  test("the host draws random teams of even size", () => {
    const guests = ["Ana", "Ben", "Cleo", "Dev", "Eli", "Fay", "Gil"].map((name) => ({ id: name, name }));
    const draw = (random: () => number) => {
      const drawn = createSdk({ hunts: [sampleHunt], random }).host({ gameId }).drawTeams({ players: guests, teamCount: 3 });
      if (!drawn.ok) throw new Error(`The draw was refused: ${drawn.reason}`);
      return drawn.value;
    };

    const teams = draw(() => 0);
    const otherTeams = draw(() => 0.99);

    for (const drawn of [teams, otherTeams]) {
      expect(drawn.map((team) => team.length).sort()).toEqual([2, 2, 3]);
      expect(drawn.flat()).toHaveLength(guests.length);
      expect(drawn.flat()).toEqual(expect.arrayContaining(guests));
    }
    expect(otherTeams).not.toEqual(teams);
  });

  test("the host creates a game and a player opens their team link and sees the names", async () => {
    const sdk = createSdk({ hunts: [sampleHunt] });

    const created = await sdk.host({ gameId }).createGame({ huntId: sampleHunt.id, teams: [redTeam, blueTeam] });
    const team = await sdk.getTeam({ gameId, teamId: "red" });

    expect(created).toEqual({ ok: true, value: undefined });
    expect(team).toEqual({
      ok: true,
      value: {
        id: "red",
        name: "Red Team",
        players: [
          { id: "ruby", name: "Ruby" },
          { id: "rory", name: "Rory" },
        ],
        huntName: "Sample Hunt",
      },
    });
    expect(await getOpenQuestIds(sdk.player(players.ruby))).toEqual([]);
  });

  test("the host starts the game now and each team sees only its own first quest", async () => {
    const { sdk, host, clock } = await setUpGame({ teams: [redTeam, blueTeam, greenTeam] });

    expect(await host.startGame()).toEqual({ ok: true, value: undefined });

    expect(await getOpenQuestIds(sdk.player(players.ruby))).toEqual(["first-red"]);
    expect(await getOpenQuestIds(sdk.player(players.bella))).toEqual(["first-blue"]);
    expect(await getOpenQuestIds(sdk.player(players.gina))).toEqual(["first-green"]);
    expect(await sdk.getTeam({ gameId, teamId: "red" })).toMatchObject({
      ok: true,
      value: { startsAt: clock.now(), endsAt: clock.now() + sampleHunt.durationMs },
    });
  });

  test("the host schedules the game and nothing opens until then", async () => {
    const { sdk, host, clock } = await setUpGame();
    const startsAt = clock.now() + 60 * MINUTE_MS;

    expect(await host.startGame({ startsAt })).toEqual({ ok: true, value: undefined });
    expect(await sdk.getTeam({ gameId, teamId: "red" })).toMatchObject({ ok: true, value: { startsAt } });

    clock.advance(60 * MINUTE_MS - 1);
    expect(await getOpenQuestIds(sdk.player(players.ruby))).toEqual([]);
    expect(await getOpenQuestIds(sdk.player(players.bella))).toEqual([]);

    clock.advance(1);
    expect(await getOpenQuestIds(sdk.player(players.ruby))).toEqual(["first-red"]);
    expect(await getOpenQuestIds(sdk.player(players.bella))).toEqual(["first-blue"]);
  });
});

describe("sad paths", () => {
  test("the host creates a game for an unknown hunt and is told it was not found", async () => {
    const host = createSdk({ hunts: [sampleHunt] }).host({ gameId });

    const created = await host.createGame({ huntId: "missing-hunt", teams: [redTeam, blueTeam] });

    expect(created).toEqual({ ok: false, reason: "huntNotFound" });
  });

  test("the host creates a game for an invalid hunt and no game is created", async () => {
    const sdk = createSdk({ hunts: [{ ...sampleHunt, durationMs: 0 }] });

    const created = await sdk.host({ gameId }).createGame({ huntId: sampleHunt.id, teams: [redTeam, blueTeam] });

    expect(created).toEqual({ ok: false, reason: "invalidHunt" });
    expect(await sdk.getTeam({ gameId, teamId: "red" })).toEqual({ ok: false, reason: "gameNotFound" });
  });

  test("the host creates a game with a team that has no first quest and no game is created", async () => {
    const sdk = createSdk({ hunts: [sampleHunt] });
    const stuckTeam = { ...blueTeam, unlocks: {} };

    const created = await sdk.host({ gameId }).createGame({ huntId: sampleHunt.id, teams: [redTeam, stuckTeam] });

    expect(created).toEqual({ ok: false, reason: "invalidTeams" });
    expect(await sdk.getTeam({ gameId, teamId: "red" })).toEqual({ ok: false, reason: "gameNotFound" });
  });

  test("the host creates the same game twice and the first one is kept", async () => {
    const { sdk, host } = await setUpGame({ teams: [redTeam, blueTeam] });

    const createdAgain = await host.createGame({ huntId: sampleHunt.id, teams: [greenTeam] });

    expect(createdAgain).toEqual({ ok: false, reason: "gameAlreadyExists" });
    expect(await sdk.getTeam({ gameId, teamId: "red" })).toMatchObject({ ok: true, value: { name: "Red Team" } });
    expect(await sdk.getTeam({ gameId, teamId: "green" })).toEqual({ ok: false, reason: "teamNotFound" });
  });

  test("the host starts the game twice and the first start time is kept", async () => {
    const { sdk, host, clock } = await setUpGame({ started: true });
    const startsAt = clock.now();
    clock.advance(5 * MINUTE_MS);

    expect(await host.startGame()).toEqual({ ok: false, reason: "alreadyStarted" });
    expect(await sdk.getTeam({ gameId, teamId: "red" })).toMatchObject({ ok: true, value: { startsAt } });
  });

  test("the host starts the game in the past and it stays unstarted", async () => {
    const { sdk, host, clock } = await setUpGame();

    expect(await host.startGame({ startsAt: clock.now() - 1 })).toEqual({ ok: false, reason: "startInPast" });
    expect(await getOpenQuestIds(sdk.player(players.ruby))).toEqual([]);
  });

  test("a player opens a team link for an unknown game and is told it was not found", async () => {
    const { sdk } = await setUpGame();

    const team = await sdk.getTeam({ gameId: "missing-game", teamId: "red" });

    expect(team).toEqual({ ok: false, reason: "gameNotFound" });
  });

  test("a player opens a team link for an unknown team and is told it was not found", async () => {
    const { sdk } = await setUpGame();

    const team = await sdk.getTeam({ gameId, teamId: "missing-team" });

    expect(team).toEqual({ ok: false, reason: "teamNotFound" });
  });

  test("the host draws more teams than there are players and is refused", () => {
    const host = createSdk({ hunts: [sampleHunt] }).host({ gameId });

    const drawn = host.drawTeams({ players: redTeam.players, teamCount: 3 });

    expect(drawn).toEqual({ ok: false, reason: "invalidTeamCount" });
  });
});
