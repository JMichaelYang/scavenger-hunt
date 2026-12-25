import type { Team } from "../../domain/entity/game";
import type { Media } from "../../domain/entity/play-event";
import { toMediaDto } from "./answer-dto";
import type { MediaDto } from "./answer-dto";

export interface TeamGalleryDto {
  teamId: string;
  teamName: string;
  media: MediaDto[];
}

export function toTeamGalleryDto(team: Team, media: Media[]): TeamGalleryDto {
  return { teamId: team.id, teamName: team.name, media: media.map(toMediaDto) };
}
