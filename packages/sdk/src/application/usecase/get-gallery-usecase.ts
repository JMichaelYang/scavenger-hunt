import { isOver } from "../../domain/entity/game";
import type { GetGalleryRefusalDto } from "../dto/refusal-dto";
import { refuse, succeed } from "../dto/result-dto";
import type { ResultDto } from "../dto/result-dto";
import { toTeamGalleryDto } from "../dto/team-gallery-dto";
import type { TeamGalleryDto } from "../dto/team-gallery-dto";
import type { ClockRepo } from "../repo/clock-repo";
import type { GameRepo } from "../repo/game-repo";
import type { HuntRepo } from "../repo/hunt-repo";
import type { PlayEventRepo } from "../repo/play-event-repo";
import { loadGame } from "./util/load-game";
import { getSubmittedMedia } from "./util/submitted-media";
import { getSubmissionStatus } from "./util/team-progress";

export class GetGalleryUseCase {
  private readonly huntRepo: HuntRepo;
  private readonly gameRepo: GameRepo;
  private readonly playEventRepo: PlayEventRepo;
  private readonly clockRepo: ClockRepo;

  constructor(huntRepo: HuntRepo, gameRepo: GameRepo, playEventRepo: PlayEventRepo, clockRepo: ClockRepo) {
    this.huntRepo = huntRepo;
    this.gameRepo = gameRepo;
    this.playEventRepo = playEventRepo;
    this.clockRepo = clockRepo;
  }

  async execute(input: {
    gameId: string;
    teamId: string;
    playerId: string;
  }): Promise<ResultDto<TeamGalleryDto[], GetGalleryRefusalDto>> {
    const { gameId, teamId, playerId } = input;
    const loaded = await loadGame(this.huntRepo, this.gameRepo, this.playEventRepo, this.clockRepo, gameId);
    if (!loaded) return refuse("gameNotFound");
    const { hunt, game, events, now } = loaded;
    const viewerTeam = game.teams.find(({ id }) => id === teamId);
    if (!viewerTeam) return refuse("teamNotFound");
    if (!viewerTeam.players.some(({ id }) => id === playerId)) return refuse("playerNotFound");
    if (!isOver(hunt, game, now)) return refuse("gameNotOver");

    const statusChanges = events.filter((event) => event.type === "statusChanged");
    const shownEvents = events.filter(
      (event) => event.type !== "submitted" || getSubmissionStatus(hunt, event, statusChanges) !== "disqualified",
    );
    return succeed(game.teams.map((team) => toTeamGalleryDto(team, getSubmittedMedia(shownEvents, team.id))));
  }
}
