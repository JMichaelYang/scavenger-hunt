import { fileURLToPath } from "node:url";
import { devices, webkit } from "playwright";
import type { Browser, Page } from "playwright";

export interface Phones {
  player: Page;
  host: Page;
  describeScreens: () => Promise<string>;
  close: () => Promise<void>;
}

interface Phone {
  page: Page;
  describeScreen: () => Promise<string>;
}

export async function openPhones(origin: string): Promise<Phones> {
  const browser = await webkit.launch();
  const player = await openPhone(browser, origin, "player");
  const host = await openPhone(browser, origin, "host");

  return {
    player: player.page,
    host: host.page,
    describeScreens: async () => {
      const screens = await Promise.all([player.describeScreen(), host.describeScreen()]);
      return screens.join("\n\n");
    },
    close: () => browser.close(),
  };
}

async function openPhone(browser: Browser, origin: string, owner: string): Promise<Phone> {
  const context = await browser.newContext({ ...devices["iPhone 14"], baseURL: origin });
  context.setDefaultTimeout(5_000);
  const page = await context.newPage();
  const screenshotPath = fileURLToPath(new URL(`../../../.cache/failed-${owner}-screen.png`, import.meta.url));

  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(String(error)));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });

  return {
    page,
    describeScreen: async () => {
      await page.screenshot({ path: screenshotPath });
      const text = await page.locator("body").innerText();
      return [
        `The ${owner}’s phone was on ${page.url()} and showed:`,
        text || "(nothing)",
        "Errors in the page:",
        errors.join("\n") || "(none)",
        `Screenshot: ${screenshotPath}`,
      ].join("\n");
    },
  };
}
