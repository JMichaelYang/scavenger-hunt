import { getEndsAt } from "../../domain/entity/game";
import type { Game, Team } from "../../domain/entity/game";
import type { Hunt, Quest } from "../../domain/entity/hunt";
import type { AnswerDto } from "./answer-dto";
import { toPlayerDto } from "./player-dto";
import type { PlayerDto } from "./player-dto";
import type { TeamEventDto } from "./team-event-dto";
import type { TeamProgressDto } from "./team-progress-dto";

export interface GameOverviewDto {
  id: string;
  huntId: string;
  huntName: string;
  startsAt?: number;
  endsAt?: number;
  quests: QuestOverviewDto[];
  teams: TeamOverviewDto[];
}

export interface QuestOverviewDto {
  id: string;
  type: string;
  title: string;
  description: string;
  images: string[];
  points: number;
  answerType: AnswerDto["type"];
}

export interface TeamOverviewDto {
  id: string;
  name: string;
  players: PlayerDto[];
  progress: TeamProgressDto;
  feed: TeamEventDto[];
}

export function toGameOverviewDto(hunt: Hunt, game: Game, teams: TeamOverviewDto[]): GameOverviewDto {
  return {
    id: game.id,
    huntId: game.huntId,
    huntName: hunt.name,
    startsAt: game.startsAt,
    endsAt: getEndsAt(hunt, game),
    quests: hunt.quests.map(toQuestOverviewDto),
    teams,
  };
}

function toQuestOverviewDto(quest: Quest): QuestOverviewDto {
  return {
    id: quest.id,
    type: quest.type,
    title: quest.title,
    description: quest.description,
    images: [...quest.images],
    points: quest.points,
    answerType: quest.answer.type,
  };
}

export function toTeamOverviewDto(team: Team, progress: TeamProgressDto, feed: TeamEventDto[]): TeamOverviewDto {
  return { id: team.id, name: team.name, players: team.players.map(toPlayerDto), progress, feed };
}
