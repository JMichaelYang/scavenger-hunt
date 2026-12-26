import type { Theme } from "@scavenger-hunt/hunts/themes";

const LONGEST_WAIT_MS = 1500;

export async function loadFonts({ title, body }: Theme["fonts"]) {
  const fonts = [`400 1em ${title}`, `500 1em ${body}`, `600 1em ${body}`, `700 1em ${body}`];
  const loaded = Promise.allSettled(fonts.map((font) => document.fonts.load(font)));
  const tooSlow = new Promise((resolve) => setTimeout(resolve, LONGEST_WAIT_MS));
  await Promise.race([loaded, tooSlow]);
}
