import type {
  BuyHintRefusalDto,
  GetGalleryRefusalDto,
  GetStandingsRefusalDto,
  GetTeamProgressRefusalDto,
  GetTeamRefusalDto,
  SubmitAnswerRefusalDto,
} from "@scavenger-hunt/sdk";

type Refusal =
  | GetTeamRefusalDto
  | GetTeamProgressRefusalDto
  | SubmitAnswerRefusalDto
  | BuyHintRefusalDto
  | GetStandingsRefusalDto
  | GetGalleryRefusalDto;

export const REFUSALS: Record<Refusal, string> = {
  gameNotFound: "We can’t find this game. Check the link with your host.",
  teamNotFound: "We can’t find this team. Check the link with your host.",
  playerNotFound: "You’re not on this team’s list. Switch player and pick your name.",
  gameNotRunning: "The game isn’t running right now.",
  gameNotOver: "The game isn’t over yet.",
  questNotOpen: "This quest isn’t open right now.",
  wrongAnswerType: "This quest needs a different kind of answer.",
  emptyAnswer: "Your answer is empty.",
  questAlreadyPassed: "Your team has already finished this quest.",
  hintNotNext: "That hint isn’t next. Refresh and try again.",
  hintNotForSale: "That hint can’t be bought.",
};

export function describeFailure(error: unknown): string {
  if (error instanceof TypeError || error instanceof DOMException) {
    return "We couldn’t connect. Check your signal and try again.";
  }
  console.error(error);
  return "Something went wrong. Please try again.";
}
