export type Theme = {
  fonts: { title: string; body: string };
  slant: number;
  colors: {
    ink: string;
    paper: string;
    header: string;
    waiting: string;
    highlight: string;
    hint: string;
    done: string;
    right: string;
    wrong: string;
  };
  questTypes: Record<string, QuestTypeTheme>;
  fallbackQuestType: QuestTypeTheme;
  phrases: { start: string; waiting: string; passed: string; ended: string };
  pictures: { landing: string; team: string; waiting: string };
};

export type QuestTypeTheme = { label: string; color: string };
