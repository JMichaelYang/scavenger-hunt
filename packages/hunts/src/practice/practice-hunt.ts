import type { HuntSetupDto } from "@scavenger-hunt/sdk";

export const practiceHunt: HuntSetupDto = {
  id: "practice",
  name: "Practice Hunt",
  durationMs: 60 * 60_000,
  quests: [
    {
      id: "photo",
      type: "main",
      title: "Say Cheese",
      description: "Take a photo of your whole team pulling silly faces.",
      images: [],
      points: 10,
      answer: { type: "media" },
      unlock: { type: "atStart" },
      hints: [],
    },
    {
      id: "riddle",
      type: "main",
      title: "Good Beginnings",
      description:
        "Every word begins with a clue: “Some Mornings Invite Long Explorations.” Which five-letter word is hiding in that sentence?",
      images: [],
      points: 20,
      answer: { type: "text", accepted: ["smile"] },
      unlock: { type: "atStart" },
      hints: [
        {
          id: "riddle-hint-1",
          text: "Read only the first letter of each word in the quoted sentence.",
          images: [],
          unlock: { type: "forPoints", cost: 2 },
        },
      ],
    },
    {
      id: "finale",
      type: "main",
      title: "Victory Pose",
      description: "Take a photo of your whole team striking a victory pose.",
      images: [],
      points: 30,
      answer: { type: "media" },
      unlock: { type: "afterQuests", questIds: ["photo", "riddle"] },
      hints: [],
    },
  ],
};
