import { theme as defaultTheme } from "./default/theme";
import type { Theme } from "./theme";

export type { QuestTypeTheme, Theme } from "./theme";

export { defaultTheme };

const themeLoaders = new Map<string, () => Promise<{ theme: Theme }>>([
  ["cancun", () => import("../cancun/theme/theme")],
  ["cancun-demo", () => import("../cancun/theme/theme")],
]);

export async function loadTheme(huntId: string): Promise<Theme> {
  const load = themeLoaders.get(huntId);
  if (!load) return defaultTheme;
  const { theme } = await load();
  return theme;
}
