import type {
  ChangeGameEndRefusalDto,
  CreateGameRefusalDto,
  DeleteGameRefusalDto,
  GetGameOverviewRefusalDto,
  OpenQuestRefusalDto,
  SetSubmissionStatusRefusalDto,
  StartGameRefusalDto,
} from "@scavenger-hunt/sdk";

export type HostRefusal =
  | CreateGameRefusalDto
  | GetGameOverviewRefusalDto
  | StartGameRefusalDto
  | ChangeGameEndRefusalDto
  | DeleteGameRefusalDto
  | SetSubmissionStatusRefusalDto
  | Exclude<OpenQuestRefusalDto, "questAlreadyOpen">;

export const HOST_REFUSALS: Record<HostRefusal, string> = {
  huntNotFound: "We can’t find this hunt. Go back and pick another one.",
  gameAlreadyExists: "That name is taken. Go back and pick another one.",
  invalidHunt: "Something is wrong with this hunt, so it can’t be played. Go back and pick another one.",
  invalidTeams: "A team could never open some of its tasks. Change its overrides and try again.",
  gameNotFound: "We can’t find this game. It may have been deleted.",
  alreadyStarted: "This game has already started.",
  startInPast: "That time has already passed. Pick a later one.",
  notStarted: "This game hasn’t started yet.",
  endInPast: "That time has already passed. Try again.",
  gameRunning: "This game is running. End it before you delete it.",
  submissionNotFound: "We can’t find this answer any more.",
  teamNotFound: "We can’t find this team any more.",
  questNotFound: "We can’t find this task any more.",
  gameNotRunning: "The game isn’t running, so tasks can’t be opened.",
};
