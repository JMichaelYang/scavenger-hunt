import type { Locator, Page } from "playwright";
import { afterEach, beforeEach, expect, test } from "vitest";
import { startLocalServer } from "../../../server/test/e2e/support/local-server";
import type { LocalServer } from "../../../server/test/e2e/support/local-server";
import { joinCancunGame, PIXEL } from "./support/cancun-game";
import { openPhones } from "./support/phone";
import type { Phones } from "./support/phone";

let server: LocalServer;
let phones: Phones;

beforeEach(async () => {
  server = await startLocalServer();
  phones = await openPhones(server.origin);
});

afterEach(() => server.stop());

afterEach(async ({ task }) => {
  try {
    if (task.result?.state === "fail") console.error(await phones.describeScreens());
  } finally {
    await phones.close();
  }
});

test("a host runs a game on one phone while a team plays it on another", async () => {
  const { player: page, host } = phones;

  await host.goto("/host");
  await host.getByRole("heading", { name: "Hosts only" }).waitFor();
  await host.goto(`/host#${server.hostKey}`);
  const noGames = host.getByText("You haven’t made any games yet.");
  await noGames.waitFor();

  await host.getByRole("button", { name: "New game" }).click();
  await host.getByRole("radio", { name: "Lost in Cancun demo" }).check();
  await host.getByRole("textbox", { name: "Game name" }).fill("Beach day");
  await host.getByText("Players see beach-day in their link.").waitFor();
  for (const name of ["Ana", "Ben", "Cam"]) {
    await host.getByRole("textbox", { name: "Who’s playing?" }).fill(name);
    await host.getByRole("button", { name: "Add", exact: true }).click();
    await host.getByRole("button", { name: `Remove ${name}` }).waitFor();
  }
  await host.getByRole("button", { name: "Draw teams" }).click();
  await host.getByRole("heading", { name: "The teams" }).waitFor();

  const foxes = host.getByRole("listitem").nth(0);
  const iguanas = host.getByRole("listitem").nth(1);
  await foxes.getByRole("textbox", { name: "Team name" }).fill("Foxes");
  await iguanas.getByRole("textbox", { name: "Team name" }).fill("Iguanas");
  for (const name of await foxes.getByRole("button", { name: /^(Ana|Ben|Cam)$/ }).allInnerTexts()) {
    await movePlayer(foxes, name, "Iguanas");
  }
  await host.getByText("Move at least one player to Foxes.").waitFor();
  await movePlayer(iguanas, "Ana", "Foxes");
  await movePlayer(iguanas, "Ben", "Foxes");

  await foxes.getByRole("button", { name: "Add an override" }).click();
  await host.getByText("Only for Foxes").waitFor();
  await host.getByRole("combobox", { name: "Task" }).selectOption("Catch of the day");
  await host.getByText("Normally opens at the start.").waitFor();
  await host.getByRole("radio", { name: "After other tasks" }).check();
  await host.getByRole("checkbox", { name: "Look closer" }).check();
  await host.getByRole("button", { name: "Save" }).click();
  await foxes.getByRole("button", { name: "Catch of the day Opens after Look closer" }).waitFor();

  const laterTab = await host.context().newPage();
  await laterTab.goto("/host/new/teams");
  await laterTab.getByRole("button", { name: "Catch of the day Opens after Look closer" }).waitFor();
  await laterTab.close();

  await host.getByRole("button", { name: "Create game" }).click();
  await host.getByRole("heading", { name: "beach-day" }).waitFor();
  const foxesLink = await copyTeamLink(host, "Foxes");
  const iguanasLink = await copyTeamLink(host, "Iguanas");

  await page.goto(new URL("no-such-team", foxesLink).href);
  await page.getByRole("alert").getByText("We can’t find this team").waitFor();

  await page.goto(foxesLink);
  const landing = page.getByRole("button", { name: "Lost in Cancun demo Tap to start" });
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

  await host.getByRole("button", { name: "Start now" }).click();
  await host.getByText("The clock starts for both teams.").waitFor();
  await host.getByRole("button", { name: "Start for everyone" }).click();
  const foxesRow = host.getByRole("button", { name: "Foxes" });
  await foxesRow.getByText("0 of 7 tasks done, 5 open.").waitFor();
  await host.getByRole("button", { name: "Iguanas" }).getByText("0 of 7 tasks done, 6 open.").waitFor();

  await refresh(page);
  const mainTasks = page.getByRole("heading", { name: "Main tasks" });
  await mainTasks.waitFor();
  await page.getByText("0 of 3 done").waitFor();
  await page.getByRole("heading", { name: "Side quests" }).waitFor();
  await page.getByText("0 of 2 done").waitFor();
  await page.getByText("Ana, Foxes").waitFor();
  const catchOfTheDay = page.getByRole("button", { name: "Catch of the day" });
  expect(await catchOfTheDay.count()).toBe(0);

  const goodBeginnings = page.getByRole("button", { name: "Good beginnings" });
  const taskTitle = page.getByRole("heading", { name: "Good beginnings" });
  await goodBeginnings.getByText("20 points").waitFor();
  await goodBeginnings.click();
  await taskTitle.waitFor();
  await page.getByText("Every word begins with a clue").waitFor();
  await page.goBack();
  await mainTasks.waitFor();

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

  await page.getByText("1 of 3 done").waitFor();
  await page.getByText("18", { exact: true }).waitFor();
  await goodBeginnings.getByText("Done").waitFor();

  await refresh(host);
  await foxesRow.getByText("1 of 7 tasks done, 4 open.").waitFor();
  await foxesRow.click();
  await host.getByText("Ana answered “smile”").waitFor();
  await host.getByRole("tab", { name: "Tasks" }).click();
  const openCatchOfTheDay = host.getByRole("button", { name: "Open now: Catch of the day" });
  await openCatchOfTheDay.click();
  await openCatchOfTheDay.waitFor({ state: "detached" });
  await host.getByRole("button", { name: "All teams" }).click();
  await foxesRow.getByText("1 of 7 tasks done, 5 open.").waitFor();

  await refresh(page);
  await catchOfTheDay.waitFor();
  await page.getByText("1 of 4 done").waitFor();
  expect(await page.getByRole("button", { name: "points" }).allInnerTexts()).toEqual([
    expect.stringContaining("Find the big letters"),
    expect.stringContaining("Catch of the day"),
    expect.stringContaining("Look closer"),
    expect.stringContaining("Good beginnings"),
    expect.stringContaining("Spot an iguana"),
    expect.stringContaining("Make a new friend"),
  ]);

  await page.getByRole("button", { name: "Make a new friend" }).scrollIntoViewIfNeeded();
  const listScroll = await getScroll(page);
  expect(listScroll).toBeGreaterThan(0);
  await page.getByRole("button", { name: "Make a new friend" }).click();
  await page.getByRole("heading", { name: "Make a new friend" }).waitFor();
  expect(await getScroll(page)).toBe(0);
  await page.getByRole("button", { name: "All tasks" }).click();
  await mainTasks.waitFor();
  expect(await getScroll(page)).toBe(listScroll);

  await goodBeginnings.click();
  await taskTitle.waitFor();
  await page.reload();
  await taskTitle.waitFor();
  expect(await landing.count()).toBe(0);
  await page.getByText("“smile” is right.").waitFor();
  await hint.waitFor();
  expect(await answer.count()).toBe(0);
  expect(await whoAreYou.count()).toBe(0);

  await page.getByRole("button", { name: "All tasks" }).click();
  await page.getByRole("button", { name: "Not you?" }).click();
  await whoAreYou.waitFor();
  expect(await landing.count()).toBe(0);
  await page.getByRole("button", { name: "Ana" }).click();
  const letters = page.getByRole("button", { name: "Find the big letters" });
  await letters.click();
  const reconnect = await dropFirstUpload(page);
  await page.getByLabel("Choose from your phone").setInputFiles([
    { name: "whole-team.png", mimeType: "image/png", buffer: PIXEL },
    { name: "sign.png", mimeType: "image/png", buffer: PIXEL },
    { name: "notes.txt", mimeType: "text/plain", buffer: Buffer.from("Bring water") },
  ]);
  await page.getByRole("alert").getByText("“notes.txt” isn’t a photo or video we can take.").waitFor();
  await page.getByRole("alert").getByText("Didn’t send").waitFor();
  await page.getByText("Sent", { exact: true }).waitFor();

  await page.getByRole("button", { name: "All tasks" }).click();
  await letters.getByText("Didn’t send").waitFor();
  await letters.click();
  await reconnect();
  await page.getByRole("button", { name: "Try again" }).click();
  await page.getByRole("button", { name: "Task passed! +10 Find the big letters" }).click();
  await page.getByText("2 of 4 done").waitFor();
  await letters.getByText("Done").waitFor();

  const photos = page.getByRole("button", { name: "Open photo full screen" });
  await letters.click();
  expect(await page.getByLabel("Take photo").getAttribute("capture")).toBe("environment");
  expect(await page.getByLabel("Take video").getAttribute("capture")).toBe("environment");
  await expect.poll(() => countShown(photos)).toBe(2);
  await page.getByText("28", { exact: true }).waitFor();

  await refresh(host);
  await foxesRow.getByText("1 new").waitFor();
  await foxesRow.click();
  await host.getByRole("button", { name: "Ana sent 2 photos Find the big letters" }).click();
  await host.getByText("Accepted, 10 points").waitFor();
  await host.getByRole("button", { name: "Turn down" }).click();
  await host.getByText("Foxes loses 10 points and can send something else.").waitFor();
  await host.getByRole("button", { name: "Turn it down" }).click();
  await host.getByText("Turned down, no points").waitFor();

  await refresh(page);
  await page.getByText("Your host turned this down. Send something else to finish the task.").waitFor();
  await page.getByText("18", { exact: true }).waitFor();
  await page.getByLabel("Take photo").setInputFiles({ name: "sign.png", mimeType: "image/png", buffer: PIXEL });
  await page.getByRole("button", { name: "Task passed! +10 Find the big letters" }).click();
  await page.getByText("2 of 4 done").waitFor();

  const ben = await joinCancunGame(server, foxesLink, "Ben");
  await ben.sendPhoto("spot-an-iguana");
  const cam = await joinCancunGame(server, iguanasLink, "Cam");
  await cam.sendText("good-beginnings", "smile");

  await host.getByRole("button", { name: "Back", exact: true }).click();
  await host.getByRole("button", { name: "All teams" }).click();
  await host.getByRole("button", { name: "End the game now" }).click();
  await host.getByRole("button", { name: "End for everyone" }).click();
  const deleteGame = host.getByRole("button", { name: "Delete this game" });
  await deleteGame.waitFor();

  await refresh(page);
  await page.getByRole("heading", { name: "Time’s up!" }).waitFor();
  await page.getByText("Foxes finished first.").waitFor();
  await page.getByText("1Foxes33", { exact: true }).waitFor();
  await page.getByText("2Iguanas20", { exact: true }).waitFor();

  await expect.poll(() => countShown(photos)).toBe(2);
  expect(await photos.count()).toBe(2);
  await photos.first().click();
  const fullScreen = page.getByRole("dialog", { name: "Picture" });
  await expect.poll(() => fullScreen.locator("img").evaluate(isShown)).toBe(true);
  await fullScreen.getByRole("button", { name: "Tap to close" }).click();
  await fullScreen.waitFor({ state: "detached" });
  expect(await countShown(photos)).toBe(2);

  await deleteGame.click();
  await host.getByRole("button", { name: "Delete everything" }).click();
  await noGames.waitFor();
});

async function movePlayer(from: Locator, name: string, toTeam: string) {
  await from.getByRole("button", { name, exact: true }).click();
  const sheet = from.page().getByRole("dialog", { name: `Move ${name}` });
  await sheet.getByRole("button", { name: `To ${toTeam}` }).click();
  await sheet.waitFor({ state: "detached" });
}

async function copyTeamLink(host: Page, teamName: string) {
  const copied = host.evaluate(
    () =>
      new Promise<string>((resolve) => {
        navigator.clipboard.writeText = async (link) => resolve(link);
      }),
  );
  const team = host.getByRole("listitem").filter({ hasText: teamName });
  await team.getByRole("button", { name: "Copy link" }).click();
  await team.getByRole("button", { name: "Copied" }).waitFor();
  return copied;
}

function isShown(image: Element) {
  return image instanceof HTMLImageElement && image.naturalWidth > 0;
}

async function countShown(photos: Locator) {
  const images = await photos.locator("img").all();
  const shown = await Promise.all(images.map((image) => image.evaluate(isShown)));
  return shown.filter(Boolean).length;
}

async function dropFirstUpload(page: Page) {
  const storage = "**/r2/s3/**";
  let dropped: string | undefined;
  await page.route(storage, (route) => {
    const request = route.request();
    if (request.method() !== "PUT") return route.continue();
    const { pathname } = new URL(request.url());
    dropped ??= pathname;
    return pathname === dropped ? route.abort() : route.continue();
  });
  return () => page.unroute(storage);
}

function getScroll(page: Page) {
  return page.evaluate(() => window.scrollY);
}

async function refresh(page: Page) {
  await page.evaluate(() => document.dispatchEvent(new Event("visibilitychange")));
}
