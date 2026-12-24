import type { HuntSetupDto, QuestUnlockDto } from "../../../src/index";

export const MINUTE_MS = 60_000;

const afterAnyFirstQuest: QuestUnlockDto = {
  type: "afterQuests",
  questIds: ["first-red", "first-blue", "first-green"],
  count: 1,
};

export const sampleHunt: HuntSetupDto = {
  id: "sample-hunt",
  name: "Sample Hunt",
  durationMs: 120 * MINUTE_MS,
  quests: [
    {
      id: "first-red",
      type: "main",
      title: "Crimson Archway",
      description: "Take a team photo under the arch.",
      images: [],
      points: 10,
      answer: { type: "media" },
      unlock: afterAnyFirstQuest,
      hints: [],
    },
    {
      id: "first-blue",
      type: "main",
      title: "Cobalt Fountain",
      description: "Take a team photo by the water.",
      images: [],
      points: 20,
      answer: { type: "media" },
      unlock: afterAnyFirstQuest,
      hints: [],
    },
    {
      id: "first-green",
      type: "main",
      title: "Emerald Greenhouse",
      description: "Take a team photo with a plant.",
      images: [],
      points: 40,
      answer: { type: "media" },
      unlock: afterAnyFirstQuest,
      hints: [],
    },
    {
      id: "text",
      type: "main",
      title: "Whispering Plaque",
      description: "What is written on the sign?",
      images: [],
      points: 80,
      answer: { type: "text", accepted: ["Velvet Pelican"] },
      unlock: afterAnyFirstQuest,
      hints: [
        {
          id: "text-hint-1",
          text: "Search beside the tallest oak",
          images: [],
          unlock: { type: "forPoints", cost: 3 },
        },
        {
          id: "text-hint-2",
          text: "Count seven steps northward",
          images: [],
          unlock: { type: "afterQuestOpens", durationMs: 10 * MINUTE_MS },
        },
        {
          id: "text-hint-3",
          text: "Read only the golden letters",
          images: [],
          unlock: { type: "forPoints", cost: 5 },
        },
      ],
    },
    {
      id: "media",
      type: "main",
      title: "Upside-Down Postcard",
      description: "Film the whole team doing a handstand.",
      images: [],
      points: 160,
      answer: { type: "media" },
      unlock: { type: "afterQuests", questIds: ["text"] },
      hints: [],
    },
    {
      id: "timed",
      type: "bonus",
      title: "Midnight Lighthouse",
      description: "What is the name of the boat?",
      images: [],
      points: 320,
      answer: { type: "text", accepted: ["Marmalade Comet"] },
      unlock: { type: "afterGameStart", durationMs: 30 * MINUTE_MS },
      hints: [
        {
          id: "timed-hint-1",
          text: "Look for the striped sail",
          images: [],
          unlock: { type: "withQuest" },
        },
      ],
    },
    {
      id: "finale",
      type: "main",
      title: "Champagne Carousel",
      description: "Take a team photo at the finish.",
      images: [],
      points: 640,
      answer: { type: "media" },
      unlock: { type: "afterQuests", questIds: ["media", "timed"] },
      hints: [],
    },
  ],
};

export const secrets = {
  acceptedAnswers: sampleHunt.quests.flatMap(({ answer }) => (answer.type === "text" ? answer.accepted : [])),
  hintTexts: sampleHunt.quests.flatMap(({ hints }) => hints.map(({ text }) => text)),
  questTitles: sampleHunt.quests.map(({ title }) => title),
};
