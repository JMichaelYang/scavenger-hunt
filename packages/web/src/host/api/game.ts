import type { HostClient, TeamSetupDto } from "@scavenger-hunt/sdk";
import type { MediaIds } from "../../api/player";
import { createHostClient } from "./host-client";

export type NewTeam = Omit<TeamSetupDto, "id">;
export type StatusInput = Parameters<HostClient["setSubmissionStatus"]>[0];
export type OpenQuestInput = Parameters<HostClient["openQuest"]>[0];

export async function getOverview(hostKey: string, gameId: string) {
  const response = await openGame(hostKey).$get({ param: toParam(gameId) });
  return response.json();
}

export async function createGame(hostKey: string, gameId: string, game: { huntId: string; teams: NewTeam[] }) {
  const response = await openGame(hostKey).$post({ param: toParam(gameId), json: game });
  return response.json();
}

export async function startGame(hostKey: string, gameId: string, startsAt?: number) {
  const response = await openGame(hostKey).start.$post({ param: toParam(gameId), json: { startsAt } });
  return response.json();
}

export async function changeEnd(hostKey: string, gameId: string, endsAt?: number) {
  const response = await openGame(hostKey).end.$post({ param: toParam(gameId), json: { endsAt } });
  return response.json();
}

export async function deleteGame(hostKey: string, gameId: string) {
  const response = await openGame(hostKey).$delete({ param: toParam(gameId) });
  return response.json();
}

export async function setSubmissionStatus(hostKey: string, gameId: string, input: StatusInput) {
  const response = await openGame(hostKey)["submission-statuses"].$post({ param: toParam(gameId), json: input });
  return response.json();
}

export async function openQuest(hostKey: string, gameId: string, input: OpenQuestInput) {
  const response = await openGame(hostKey).quests.$post({ param: toParam(gameId), json: input });
  return response.json();
}

export async function getMediaUrl(hostKey: string, gameId: string, { ownerTeamId, mediaId }: MediaIds) {
  const response = await openGame(hostKey).media[":teamId"][":mediaId"].$get({
    param: {
      ...toParam(gameId),
      teamId: encodeURIComponent(ownerTeamId),
      mediaId: encodeURIComponent(mediaId),
    },
  });
  return response.json();
}

function openGame(hostKey: string) {
  return createHostClient(hostKey).games[":gameId"];
}

function toParam(gameId: string) {
  return { gameId: encodeURIComponent(gameId) };
}
