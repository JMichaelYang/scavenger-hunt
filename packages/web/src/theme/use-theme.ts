import type { QuestTypeTheme, Theme } from "@scavenger-hunt/hunts/themes";
import { createContext, useContext } from "react";

export const ThemeContext = createContext<Theme | undefined>(undefined);

export function useTheme(): Theme {
  const theme = useContext(ThemeContext);
  if (!theme) throw new Error("useTheme needs a ThemeProvider above it");
  return theme;
}

export function useQuestType(type: string): QuestTypeTheme {
  const { questTypes, fallbackQuestType } = useTheme();
  return questTypes[type] ?? fallbackQuestType;
}
