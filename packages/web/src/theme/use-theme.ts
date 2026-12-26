import type { QuestTypeTheme, Theme } from "@scavenger-hunt/hunts/themes";
import { createContext, useContext, useEffect } from "react";

type ThemeState = { theme: Theme; themedHuntId?: string; setHuntId: (huntId: string) => void };

export const ThemeContext = createContext<ThemeState | undefined>(undefined);

function useThemeState() {
  const state = useContext(ThemeContext);
  if (!state) throw new Error("Themes need a ThemeProvider above them");
  return state;
}

export function useTheme(): Theme {
  return useThemeState().theme;
}

export function useQuestType(type: string): QuestTypeTheme {
  const { questTypes, fallbackQuestType } = useTheme();
  return questTypes[type] ?? fallbackQuestType;
}

export function useHuntTheme(huntId: string | undefined): boolean {
  const { themedHuntId, setHuntId } = useThemeState();

  useEffect(() => {
    if (huntId !== undefined) setHuntId(huntId);
  }, [huntId, setHuntId]);

  return huntId !== undefined && huntId === themedHuntId;
}
