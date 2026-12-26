import type { Page } from "playwright";
import { afterEach, beforeEach, expect, test } from "vitest";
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
  const landing = page.getByRole("button", { name: "Lost in Cancun Tap to start" });
  const teamName = page.getByRole("heading", { name: "Foxes" });
  const whoAreYou = page.getByRole("heading", { name: "Who are you?" });
  await landing.click();
  await teamName.waitFor();
  await whoAreYou.waitFor();

  await page.context().setOffline(true);
  await refresh(page);
  const noSignal = page.getByRole("alert").getByText("We couldn’t connect");
  await noSignal.waitFor();
  await whoAreYou.waitFor();

  await page.context().setOffline(false);
  await page.getByRole("button", { name: "Try again" }).click();
  await noSignal.waitFor({ state: "detached" });

  await page.getByRole("button", { name: "Ben" }).click();
  const holdTight = page.getByRole("heading", { name: "Hold tight" });
  await holdTight.waitFor();
  await page.getByText("Ben, Foxes").waitFor();

  await page.getByRole("button", { name: "Not you?" }).click();
  await page.getByRole("button", { name: "Ana" }).click();
  await page.getByText("Ana, Foxes").waitFor();

  await game.start();
  await refresh(page);
  await holdTight.waitFor({ state: "detached" });
  await teamName.waitFor();

  await page.reload();
  await landing.click();
  await teamName.waitFor();
  expect(await whoAreYou.count()).toBe(0);
});

async function refresh(page: Page) {
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
}
