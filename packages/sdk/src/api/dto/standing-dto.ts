import type { Standing } from "../../domain/usecase/get-standings-usecase";

export interface StandingDto {
  place: number;
  teamId: string;
  teamName: string;
  score: number;
}

export function toStandingDto(standing: Standing): StandingDto {
  return {
    place: standing.place,
    teamId: standing.teamId,
    teamName: standing.teamName,
    score: standing.score,
  };
}
