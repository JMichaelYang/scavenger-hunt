import { defaultTheme, loadTheme } from "@scavenger-hunt/hunts/themes";
import type { Theme } from "@scavenger-hunt/hunts/themes";
import { useEffect, useLayoutEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { applyTheme } from "./apply-theme";
import { loadFonts } from "./load-fonts";
import { ThemeContext } from "./use-theme";

type Themed = { theme: Theme; themedHuntId?: string };

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [huntId, setHuntId] = useState<string>();
  const [themed, setThemed] = useState<Themed>({ theme: defaultTheme });

  useLayoutEffect(() => applyTheme(themed.theme), [themed.theme]);

  useEffect(() => {
    if (huntId === undefined) return;
    let current = true;
    loadThemeAndFonts(huntId).then((theme) => {
      if (current) setThemed({ theme, themedHuntId: huntId });
    });
    return () => {
      current = false;
    };
  }, [huntId]);

  const state = useMemo(() => ({ ...themed, setHuntId }), [themed]);
  return <ThemeContext value={state}>{children}</ThemeContext>;
}

async function loadThemeAndFonts(huntId: string) {
  try {
    const theme = await loadTheme(huntId);
    await loadFonts(theme.fonts);
    return theme;
  } catch (error) {
    console.error(error);
    return defaultTheme;
  }
}
