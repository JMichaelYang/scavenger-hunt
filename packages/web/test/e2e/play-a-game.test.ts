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
  const mainTasks = page.getByRole("heading", { name: "Main tasks" });
  await mainTasks.waitFor();
  await page.getByText("0 of 4 done").waitFor();
  await page.getByRole("heading", { name: "Side quests" }).waitFor();
  await page.getByText("0 of 2 done").waitFor();
  await page.getByText("Ana, Foxes").waitFor();

  const goodBeginnings = page.getByRole("button", { name: "Good beginnings" });
  const taskTitle = page.getByRole("heading", { name: "Good beginnings" });
  await goodBeginnings.getByText("20 points").waitFor();
  await goodBeginnings.click();
  await taskTitle.waitFor();
  await page.getByText("Every word begins with a clue").waitFor();
  await page.goBack();
  await mainTasks.waitFor();

  await page.getByRole("button", { name: "Make a new friend" }).scrollIntoViewIfNeeded();
  const listScroll = await getScroll(page);
  expect(listScroll).toBeGreaterThan(0);
  await page.getByRole("button", { name: "Make a new friend" }).click();
  await page.getByRole("heading", { name: "Make a new friend" }).waitFor();
  expect(await getScroll(page)).toBe(0);
  await page.getByRole("button", { name: "All tasks" }).click();
  await mainTasks.waitFor();
  expect(await getScroll(page)).toBe(listScroll);

  await page.getByRole("button", { name: "Look closer" }).click();
  await page.getByRole("button", { name: "Open picture full screen" }).click();
  const picture = page.getByRole("dialog", { name: "Picture" });
  await picture.waitFor();
  await picture.getByRole("button", { name: "Tap to close" }).click();
  await picture.waitFor({ state: "detached" });
  await page.getByRole("button", { name: "All tasks" }).click();

  await goodBeginnings.click();
  const hint = page.getByText("Read only the first letter of each word");
  await page.getByRole("button", { name: "Get a hint for 2 points" }).click();
  await page.getByRole("heading", { name: "Spend 2 points?" }).waitFor();
  await page.getByRole("button", { name: "Get the hint" }).click();
  await hint.waitFor();
  await page.getByText("-2", { exact: true }).waitFor();

  const answer = page.getByRole("textbox", { name: "Your answer" });
  const send = page.getByRole("button", { name: "Send answer" });
  await answer.fill("laugh");
  await send.click();
  await page.getByRole("alert").getByText("Not quite. Have another go.").waitFor();
  await refresh(page);
  expect(await answer.inputValue()).toBe("laugh");

  await answer.fill("smile");
  await page.context().setOffline(true);
  await send.click();
  await page.locator("form").getByRole("alert").getByText("We couldn’t connect").waitFor();
  await page.context().setOffline(false);
  await send.click();
  await page.getByRole("button", { name: "Task passed! +20 Good beginnings" }).click();

  await page.getByText("1 of 4 done").waitFor();
  await page.getByText("18", { exact: true }).waitFor();
  await goodBeginnings.getByText("Done").waitFor();
  expect(await page.getByRole("button", { name: "points" }).allInnerTexts()).toEqual([
    expect.stringContaining("Find the big letters"),
    expect.stringContaining("Catch of the day"),
    expect.stringContaining("Look closer"),
    expect.stringContaining("Good beginnings"),
    expect.stringContaining("Spot an iguana"),
    expect.stringContaining("Make a new friend"),
  ]);

  await goodBeginnings.click();
  await taskTitle.waitFor();
  await page.reload();
  await landing.click();
  await taskTitle.waitFor();
  await page.getByText("“smile” is right.").waitFor();
  await hint.waitFor();
  expect(await answer.count()).toBe(0);
  expect(await whoAreYou.count()).toBe(0);

  await game.sendPhotoAsBen("spot-an-iguana");
  await game.answerAsRival("good-beginnings", "smile");
  await game.end();
  await refresh(page);
  await page.getByRole("heading", { name: "Time’s up!" }).waitFor();
  await page.getByText("Foxes finished first.").waitFor();
  await page.getByText("1Foxes23", { exact: true }).waitFor();
  await page.getByText("2Iguanas20", { exact: true }).waitFor();

  const photo = page.getByRole("button", { name: "Open photo full screen" });
  await photo.click();
  const fullScreen = page.getByRole("dialog", { name: "Picture" });
  await expect.poll(() => fullScreen.locator("img").evaluate(isShown)).toBe(true);
  await fullScreen.getByRole("button", { name: "Tap to close" }).click();
  await fullScreen.waitFor({ state: "detached" });
  expect(await photo.locator("img").evaluate(isShown)).toBe(true);
});

function isShown(image: Element) {
  return image instanceof HTMLImageElement && image.naturalWidth > 0;
}

function getScroll(page: Page) {
  return page.evaluate(() => window.scrollY);
}

async function refresh(page: Page) {
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
}
