import type { DeleteGameRefusalDto, GetGameOverviewRefusalDto, StartGameRefusalDto } from "@scavenger-hunt/sdk";

export type HostRefusal = GetGameOverviewRefusalDto | StartGameRefusalDto | DeleteGameRefusalDto;

export const HOST_REFUSALS: Record<HostRefusal, string> = {
  gameNotFound: "We can’t find this game. It may have been deleted.",
  alreadyStarted: "This game has already started.",
  startInPast: "That time has already passed. Pick a later one.",
  gameRunning: "This game is running. End it before you delete it.",
};
