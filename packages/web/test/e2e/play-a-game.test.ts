import { afterEach, beforeEach, test } from "vitest";
import { startLocalServer } from "../../../server/test/e2e/support/local-server";
import type { LocalServer } from "../../../server/test/e2e/support/local-server";
import { createCancunGame } from "./support/cancun-game";
import { openPhone } from "./support/phone";
import type { Phone } from "./support/phone";

let server: LocalServer;
let phone: Phone;

beforeEach(async () => {
  server = await startLocalServer();
  phone = await openPhone(server.origin);
});

afterEach(() => server.stop());

afterEach(async ({ task }) => {
  try {
    if (task.result?.state === "fail") console.error(await phone.describeScreen());
  } finally {
    await phone.close();
  }
});

test("a team plays a game on a phone", async () => {
  const { page } = phone;
  const game = await createCancunGame(server);

  await page.goto(`/play/${game.gameId}/no-such-team`);
  await page.getByRole("alert").getByText("We can’t find this team").waitFor();

  await page.goto(game.link);
  await page.getByRole("heading", { name: "Foxes" }).waitFor();

  await page.context().setOffline(true);
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
  const noSignal = page.getByRole("alert").getByText("We couldn’t connect");
  await noSignal.waitFor();
  await page.getByRole("heading", { name: "Foxes" }).waitFor();

  await page.context().setOffline(false);
  await page.getByRole("button", { name: "Try again" }).click();
  await noSignal.waitFor({ state: "detached" });
});
