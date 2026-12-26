import { loadTheme } from "@scavenger-hunt/hunts/themes";
import type { Theme } from "@scavenger-hunt/hunts/themes";
import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { applyTheme } from "./apply-theme";
import { loadFonts } from "./load-fonts";
import { ThemeContext } from "./use-theme";

export function ThemeProvider({ huntId, children }: { huntId: string; children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let current = true;

    async function load() {
      const loaded = await loadTheme(huntId);
      await loadFonts(loaded.fonts);
      if (!current) return;
      applyTheme(loaded);
      setTheme(loaded);
    }

    load().catch((error: unknown) => {
      console.error(error);
      if (current) setFailed(true);
    });
    return () => {
      current = false;
    };
  }, [huntId]);

  if (theme) return <ThemeContext value={theme}>{children}</ThemeContext>;
  if (failed) {
    return (
      <>
        <p role="alert">We couldn’t load the hunt. Check your signal and try again.</p>
        <button type="button" onClick={() => location.reload()}>
          Try again
        </button>
      </>
    );
  }
  return <p role="status">Loading…</p>;
}
