import type { Theme } from "./theme";

export type { QuestTypeTheme, Theme } from "./theme";

const loadDefaultTheme = () => import("./default/theme");

const themeLoaders = new Map<string, () => Promise<{ theme: Theme }>>([
  ["cancun", () => import("../cancun/theme/theme")],
]);

export async function loadTheme(huntId: string): Promise<Theme> {
  const load = themeLoaders.get(huntId) ?? loadDefaultTheme;
  const { theme } = await load();
  return theme;
}
