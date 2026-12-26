import type { PlayerClient } from "@scavenger-hunt/sdk";
import { client } from "./client";

export interface PlayerIds {
  gameId: string;
  teamId: string;
  playerId: string;
}

export interface MediaIds {
  ownerTeamId: string;
  mediaId: string;
}

export type AnswerInput = Parameters<PlayerClient["submitAnswer"]>[0];
export type UploadInput = Parameters<PlayerClient["startUpload"]>[0];
export type HintInput = Parameters<PlayerClient["buyHint"]>[0];

const player = client.api.games[":gameId"].teams[":teamId"].players[":playerId"];

export async function getProgress(param: PlayerIds) {
  const response = await player.progress.$get({ param });
  return response.json();
}

export async function submitAnswer(param: PlayerIds, json: AnswerInput) {
  const response = await player.answers.$post({ param, json });
  return response.json();
}

export async function startUpload(param: PlayerIds, json: UploadInput) {
  const response = await player.uploads.$post({ param, json });
  return response.json();
}

export async function buyHint(param: PlayerIds, json: HintInput) {
  const response = await player.hints.$post({ param, json });
  return response.json();
}

export async function getStandings(param: PlayerIds) {
  const response = await player.standings.$get({ param });
  return response.json();
}

export async function getMediaUrl(param: PlayerIds & MediaIds) {
  const response = await player.media[":ownerTeamId"][":mediaId"].$get({ param });
  return response.json();
}

export async function getGallery(param: PlayerIds) {
  const response = await player.gallery.$get({ param });
  return response.json();
}
