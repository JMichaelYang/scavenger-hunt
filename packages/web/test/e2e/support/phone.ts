import { fileURLToPath } from "node:url";
import { devices, webkit } from "playwright";
import type { Page } from "playwright";

export interface Phone {
  page: Page;
  describeScreen: () => Promise<string>;
  close: () => Promise<void>;
}

const screenshotPath = fileURLToPath(new URL("../../../.cache/failed-screen.png", import.meta.url));

export async function openPhone(origin: string): Promise<Phone> {
  const browser = await webkit.launch();
  const context = await browser.newContext({ ...devices["iPhone 14"], baseURL: origin });
  context.setDefaultTimeout(5_000);
  const page = await context.newPage();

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
        `The phone was on ${page.url()} and showed:`,
        text || "(nothing)",
        "Errors in the page:",
        errors.join("\n") || "(none)",
        `Screenshot: ${screenshotPath}`,
      ].join("\n");
    },
    close: () => browser.close(),
  };
}
