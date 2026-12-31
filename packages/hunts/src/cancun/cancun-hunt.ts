import type { HintSetupDto, HuntSetupDto, QuestUnlockDto } from "@scavenger-hunt/sdk";
import beachMap from "./images/beach-map.jpg?no-inline";
import beachImage from "./images/beach.jpg?no-inline";
import flagsMap from "./images/flags-map.jpg?no-inline";
import flagsImage from "./images/flags.jpg?no-inline";
import monumentMap from "./images/monument-map.jpg?no-inline";
import monumentImage from "./images/monument.jpg?no-inline";
import poolMap from "./images/pool-map.jpg?no-inline";
import poolImage from "./images/pool.jpg?no-inline";
import shopMap from "./images/shop-map.jpg?no-inline";
import shopImage from "./images/shop.jpg?no-inline";
import statueMap from "./images/statue-map.jpg?no-inline";
import statueImage from "./images/statue.jpg?no-inline";

const afterAnyStartingTask: QuestUnlockDto = {
  type: "afterQuests",
  questIds: ["feet-in-the-water", "all-in-a-row", "just-one-sip"],
  count: 1,
};

const afterHalfAnHour: QuestUnlockDto = { type: "afterGameStart", durationMs: 30 * 60_000 };

export const cancunHunt: HuntSetupDto = {
  id: "cancun",
  name: "Lost in Cancun",
  durationMs: 2 * 60 * 60_000,
  quests: [
    {
      id: "feet-in-the-water",
      type: "main",
      title: "Feet in the water",
      description: [
        "It says it’s a palace, but no king lives here.",
        "You’ve got your own room key, so the answer is near.",
        "The beach out the back has the very same name:",
        "go stand in its water, and you’re in the game.",
        "",
        "Take a picture of two teammates with the wooden poles behind you. All four feet must be in the water.",
      ].join("\n"),
      images: [beachImage],
      points: 20,
      answer: { type: "media" },
      unlock: afterAnyStartingTask,
      hints: [mapHint("feet-in-the-water", beachMap)],
    },
    {
      id: "all-in-a-row",
      type: "main",
      title: "All in a row",
      description: [
        "They come every night and they’re gone when you wake.",
        "The rest of my name is what beach castles take.",
        "I’ve rooms by the sea and a curve of a drive,",
        "where a whole row of countries waves as you arrive.",
        "",
        "Take a selfie with all three of you and every flag behind you. Stay within 30 feet of the flags.",
      ].join("\n"),
      images: [flagsImage],
      points: 20,
      answer: { type: "media" },
      unlock: afterAnyStartingTask,
      hints: [mapHint("all-in-a-row", flagsMap)],
    },
    {
      id: "just-one-sip",
      type: "main",
      title: "Just one sip",
      description: [
        "A creature so slow, with its house on its back,",
        "has lent me its name, and there’s plenty to pack:",
        "sombreros and swimsuits and gifts by the score.",
        "Somewhere in my walls is the right little store.",
        "",
        "Buy at least one shot glass. Take a picture at the checkout with two teammates in it.",
      ].join("\n"),
      images: [shopImage],
      points: 20,
      answer: { type: "media" },
      unlock: afterAnyStartingTask,
      hints: [mapHint("just-one-sip", shopMap)],
    },
    {
      id: "strike-a-pose",
      type: "main",
      title: "Strike a pose",
      description: [
        "Take builders of pyramids, kings of this land,",
        "then add on a party with rides and a band.",
        "Put both words together, you’ve got where I stay:",
        "a little hotel dressed the stone-temple way.",
        "",
        "Take a picture with two teammates, within 20 feet of the statue.",
      ].join("\n"),
      images: [statueImage],
      points: 20,
      answer: { type: "media" },
      unlock: afterAnyStartingTask,
      hints: [mapHint("strike-a-pose", statueMap)],
    },
    {
      id: "first-check-in",
      type: "main",
      title: "First check-in",
      description: [
        "The sea gets the crowds, but the lagoon’s got me.",
        "We share the same surname, as maps will agree.",
        "This strip had no beds till I opened a few:",
        "the very first hotel. So, do you know who?",
        "",
        "Take a picture with two teammates, within 20 feet of the monument.",
      ].join("\n"),
      images: [monumentImage],
      points: 20,
      answer: { type: "media" },
      unlock: afterAnyStartingTask,
      hints: [mapHint("first-check-in", monumentMap)],
    },
    {
      id: "horn-player",
      type: "main",
      title: "Horn player",
      description: [
        "There’s water both sides of me, salty and not.",
        "One’s waves and one’s chlorine, and both hit the spot.",
        "There’s always a towel and a drink within reach.",
        "I’m where people go when they’re tired of the beach.",
        "",
        "Take a picture with two teammates, within 20 feet of the statue.",
      ].join("\n"),
      images: [poolImage],
      points: 20,
      answer: { type: "media" },
      unlock: afterAnyStartingTask,
      hints: [mapHint("horn-player", poolMap)],
    },
    {
      id: "coco-loco",
      type: "side",
      title: "Coco Loco",
      description: "Drink one Coco Loco or piña colada each. Take a selfie of the team with the empties.",
      images: [],
      points: 10,
      answer: { type: "media" },
      unlock: afterAnyStartingTask,
      hints: [],
    },
    {
      id: "bottoms-up",
      type: "side",
      title: "Bottoms up",
      description: "Take a video selfie of the whole team taking a shot.",
      images: [],
      points: 10,
      answer: { type: "media" },
      unlock: afterAnyStartingTask,
      hints: [],
    },
    {
      id: "flip-cup-relay",
      type: "side",
      title: "Flip cup relay",
      description:
        "Three cups of beer, one each. Film the whole relay. Each of you must land your flip before the next one starts.",
      images: [],
      points: 10,
      answer: { type: "media" },
      unlock: afterAnyStartingTask,
      hints: [],
    },
    {
      id: "shotgun",
      type: "side",
      title: "Shotgun",
      description: "Film the whole team shotgunning a beer each.",
      images: [],
      points: 10,
      answer: { type: "media" },
      unlock: afterAnyStartingTask,
      hints: [],
    },
    {
      id: "new-best-friend",
      type: "side",
      title: "New best friend",
      description: "Take a picture with a stranger who’s happy to be in it, and at least two teammates.",
      images: [],
      points: 10,
      answer: { type: "media" },
      unlock: afterAnyStartingTask,
      hints: [],
    },
    {
      id: "swim-up-drink",
      type: "side",
      title: "Swim-up drink",
      description: "Finish a drink each in the pool. Take a picture of the whole team in the water with the empties.",
      images: [],
      points: 10,
      answer: { type: "media" },
      unlock: afterAnyStartingTask,
      hints: [],
    },
    {
      id: "water-break",
      type: "health",
      title: "Water break",
      description: "Finish at least two standard bottles of water as a team. Send a picture of the empties.",
      images: [],
      points: 50,
      answer: { type: "media" },
      unlock: afterHalfAnHour,
      hints: [],
    },
    {
      id: "taco-time",
      type: "health",
      title: "Taco time",
      description: "Find some tacos and eat at least one each. Send a picture of the team with them.",
      images: [],
      points: 50,
      answer: { type: "media" },
      unlock: afterHalfAnHour,
      hints: [],
    },
  ],
};

function mapHint(questId: string, map: string): HintSetupDto {
  return { id: `${questId}-map`, text: "Here’s the spot.", images: [map], unlock: { type: "forPoints", cost: 10 } };
}
