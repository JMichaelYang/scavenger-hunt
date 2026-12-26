import type { Theme } from "@scavenger-hunt/hunts/themes";

export function applyTheme({ colors, fonts, slant }: Theme) {
  const { style } = document.documentElement;
  for (const [name, color] of Object.entries(colors)) style.setProperty(`--${name}`, color);
  style.setProperty("--font-title", fonts.title);
  style.setProperty("--font-body", fonts.body);
  style.setProperty("--slant", String(slant));
}
