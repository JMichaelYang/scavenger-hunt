import type { Theme } from "../theme";
import landing from "./landing.svg?no-inline";
import team from "./team.svg?no-inline";
import waiting from "./waiting.svg?no-inline";

export const theme: Theme = {
  fonts: {
    title: 'ui-rounded, "Arial Rounded MT Bold", system-ui, sans-serif',
    body: "system-ui, sans-serif",
  },
  slant: 0,
  colors: {
    ink: "#1f2b47",
    paper: "#ffffff",
    header: "#8ecdf0",
    waiting: "#a5dcb8",
    highlight: "#ffd05c",
    hint: "#fff0c9",
    done: "#46536f",
    right: "#1b7048",
    wrong: "#b92c3c",
  },
  questTypes: {
    main: { label: "Main tasks", color: "#ffd05c" },
    side: { label: "Side quests", color: "#8ecdf0" },
    health: { label: "Health quests", color: "#a5dcb8" },
  },
  fallbackQuestType: { label: "More tasks", color: "#d5d0f2" },
  phrases: {
    start: "Tap to start",
    waiting: "Almost time",
    passed: "Task passed!",
    ended: "Time’s up!",
  },
  pictures: { landing, team, waiting },
};
