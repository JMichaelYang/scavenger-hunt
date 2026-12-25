import { isOver } from "../../domain/entity/game";
import type { GetPlayerMediaUrlRefusalDto } from "../dto/refusal-dto";
import { refuse, succeed } from "../dto/result-dto";
import type { ResultDto } from "../dto/result-dto";
import type { ClockRepo } from "../repo/clock-repo";
import type { GameRepo } from "../repo/game-repo";
import type { HuntRepo } from "../repo/hunt-repo";
import type { MediaRepo } from "../repo/media-repo";
import type { PlayEventRepo } from "../repo/play-event-repo";
import { loadGame } from "./util/load-game";
import { hasSubmittedMedia } from "./util/submitted-media";

export class GetPlayerMediaUrlUseCase {
  private readonly huntRepo: HuntRepo;
  private readonly gameRepo: GameRepo;
  private readonly playEventRepo: PlayEventRepo;
  private readonly clockRepo: ClockRepo;
  private readonly mediaRepo: MediaRepo;

  constructor(
    huntRepo: HuntRepo,
    gameRepo: GameRepo,
    playEventRepo: PlayEventRepo,
    clockRepo: ClockRepo,
    mediaRepo: MediaRepo,
  ) {
    this.huntRepo = huntRepo;
    this.gameRepo = gameRepo;
    this.playEventRepo = playEventRepo;
    this.clockRepo = clockRepo;
    this.mediaRepo = mediaRepo;
  }

  async execute(input: {
    gameId: string;
    viewerTeamId: string;
    playerId: string;
    ownerTeamId: string;
    mediaId: string;
  }): Promise<ResultDto<{ url: string }, GetPlayerMediaUrlRefusalDto>> {
    const { gameId, viewerTeamId, playerId, ownerTeamId, mediaId } = input;
    const loaded = await loadGame(this.huntRepo, this.gameRepo, this.playEventRepo, this.clockRepo, gameId);
    if (!loaded) return refuse("gameNotFound");
    const { hunt, game, events, now } = loaded;
    const viewerTeam = game.teams.find(({ id }) => id === viewerTeamId);
    if (!viewerTeam) return refuse("teamNotFound");
    if (!viewerTeam.players.some(({ id }) => id === playerId)) return refuse("playerNotFound");
    if (!game.teams.some(({ id }) => id === ownerTeamId)) return refuse("teamNotFound");
    if (ownerTeamId !== viewerTeamId && !isOver(hunt, game, now)) return refuse("gameNotOver");
    if (!hasSubmittedMedia(events, ownerTeamId, mediaId)) return refuse("mediaNotFound");

    return succeed({ url: await this.mediaRepo.createViewUrl(gameId, ownerTeamId, mediaId) });
  }
}
