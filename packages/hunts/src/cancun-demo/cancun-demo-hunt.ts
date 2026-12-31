import type { HuntSetupDto } from "@scavenger-hunt/sdk";
import lookCloserImage from "./images/look-closer.svg?no-inline";
import taxiImage from "./images/taxi.svg?no-inline";

export const cancunDemoHunt: HuntSetupDto = {
  id: "cancun-demo",
  name: "Lost in Cancun demo",
  durationMs: 2 * 60 * 60_000,
  quests: [
    {
      id: "find-letters",
      type: "main",
      title: "Find the big letters",
      description: "Take a photo of your whole team in front of the giant CANCÚN sign.",
      images: [],
      points: 10,
      answer: { type: "media" },
      unlock: { type: "atStart" },
      hints: [],
    },
    {
      id: "good-beginnings",
      type: "main",
      title: "Good beginnings",
      description:
        "Every word begins with a clue: “Some Mornings Invite Long Explorations.” Which five-letter word is hiding in that sentence?",
      images: [],
      points: 20,
      answer: { type: "text", accepted: ["smile"] },
      unlock: { type: "atStart" },
      hints: [
        {
          id: "good-beginnings-hint-1",
          text: "Read only the first letter of each word in the quoted sentence.",
          images: [],
          unlock: { type: "forPoints", cost: 2 },
        },
        {
          id: "good-beginnings-hint-2",
          text: "It is something you do for a photo.",
          images: [],
          unlock: { type: "forPoints", cost: 4 },
        },
      ],
    },
    {
      id: "catch-of-the-day",
      type: "main",
      title: "Catch of the day",
      description: "Film your team ordering something none of you can pronounce. Then eat it.",
      images: [],
      points: 20,
      answer: { type: "media" },
      unlock: { type: "atStart" },
      hints: [
        {
          id: "catch-of-the-day-hint-1",
          text: "Look for a seafood place with a menu in Spanish, and point at the longest word on it.",
          images: [],
          unlock: { type: "afterQuestOpens", durationMs: 10 * 60_000 },
        },
      ],
    },
    {
      id: "look-closer",
      type: "main",
      title: "Look closer",
      description:
        "This is a tiny piece of something you will pass today. Find it and take a team photo with it.",
      images: [lookCloserImage],
      points: 15,
      answer: { type: "media" },
      unlock: { type: "atStart" },
      hints: [
        {
          id: "look-closer-hint-1",
          text: "Zoom out a little. It might even give you a ride.",
          images: [taxiImage],
          unlock: { type: "forPoints", cost: 3 },
        },
      ],
    },
    {
      id: "spot-an-iguana",
      type: "side",
      title: "Spot an iguana",
      description: "Get a photo of an iguana. Keep a polite distance.",
      images: [],
      points: 5,
      answer: { type: "media" },
      unlock: { type: "atStart" },
      hints: [],
    },
    {
      id: "new-friend",
      type: "side",
      title: "Make a new friend",
      description: "Take a photo with someone wearing the same colour as your team.",
      images: [],
      points: 5,
      answer: { type: "media" },
      unlock: { type: "atStart" },
      hints: [],
    },
    {
      id: "water-break",
      type: "health",
      title: "Water break",
      description: "Everyone finishes a full bottle of water. Send a photo of the empties.",
      images: [],
      points: 5,
      answer: { type: "media" },
      unlock: { type: "afterGameStart", durationMs: 30 * 60_000 },
      hints: [],
    },
  ],
};
