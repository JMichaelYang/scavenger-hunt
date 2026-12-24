import { createSdk } from "../../../src/index";
import type { HostClient, Sdk, TeamSetupDto } from "../../../src/index";
import { createClock } from "./clock";
import type { TestClock } from "./clock";
import { sampleHunt } from "./sample-hunt";

export const gameId = "sample-game";

export const redTeam: TeamSetupDto = {
  id: "red",
  name: "Red Team",
  players: [
    { id: "ruby", name: "Ruby" },
    { id: "rory", name: "Rory" },
  ],
  unlocks: { "first-red": { type: "atStart" } },
};

export const blueTeam: TeamSetupDto = {
  id: "blue",
  name: "Blue Team",
  players: [
    { id: "bella", name: "Bella" },
    { id: "bruno", name: "Bruno" },
  ],
  unlocks: { "first-blue": { type: "atStart" } },
};

export const greenTeam: TeamSetupDto = {
  id: "green",
  name: "Green Team",
  players: [
    { id: "gina", name: "Gina" },
    { id: "gus", name: "Gus" },
  ],
  unlocks: { "first-green": { type: "atStart" } },
};

export const players = {
  ruby: { gameId, teamId: "red", playerId: "ruby" },
  rory: { gameId, teamId: "red", playerId: "rory" },
  bella: { gameId, teamId: "blue", playerId: "bella" },
  bruno: { gameId, teamId: "blue", playerId: "bruno" },
  gina: { gameId, teamId: "green", playerId: "gina" },
  gus: { gameId, teamId: "green", playerId: "gus" },
};

export async function setUpGame(
  options: { teams?: TeamSetupDto[]; started?: boolean } = {},
): Promise<{ sdk: Sdk; host: HostClient; clock: TestClock }> {
  const { teams = [redTeam, blueTeam], started = false } = options;
  const clock = createClock();
  const sdk = createSdk({ hunts: [sampleHunt], now: clock.now });
  const host = sdk.host({ gameId });

  const created = await host.createGame({ huntId: sampleHunt.id, teams });
  if (!created.ok) throw new Error(`The sample game was not created: ${created.reason}`);
  if (started) {
    const start = await host.startGame();
    if (!start.ok) throw new Error(`The sample game was not started: ${start.reason}`);
  }
  return { sdk, host, clock };
}
