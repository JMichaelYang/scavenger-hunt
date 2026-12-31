import "@fontsource/bowlby-one/latin-400.css";
import "@fontsource/barlow/latin-500.css";
import "@fontsource/barlow/latin-600.css";
import "@fontsource/barlow/latin-700.css";
import type { Theme } from "../../themes/theme";
import landing from "./landing.svg?no-inline";
import team from "./team.svg?no-inline";
import waiting from "./waiting.svg?no-inline";

export const theme: Theme = {
  fonts: {
    title: '"Bowlby One", Impact, "Arial Black", sans-serif',
    body: '"Barlow", "Helvetica Neue", Arial, sans-serif',
  },
  slant: 10,
  colors: {
    ink: "#17101f",
    paper: "#ffffff",
    header: "#ff6b7d",
    waiting: "#27cdbf",
    highlight: "#ffc928",
    hint: "#ffe9b8",
    done: "#4a4155",
    right: "#0c7a4d",
    wrong: "#c4162f",
  },
  questTypes: {
    main: { label: "Main tasks", color: "#ffc928" },
    side: { label: "Side quests", color: "#ff6b7d" },
    health: { label: "Health quests", color: "#27cdbf" },
  },
  fallbackQuestType: { label: "More tasks", color: "#d8c9f5" },
  phrases: {
    start: "Tap to start",
    waiting: "Hold tight",
    passed: "Task passed!",
    ended: "Time’s up! Meet in the lobby",
  },
  pictures: { landing, team, waiting },
};
