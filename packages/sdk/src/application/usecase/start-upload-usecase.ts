import type { StartUploadRefusalDto } from "../dto/refusal-dto";
import { refuse, succeed } from "../dto/result-dto";
import type { ResultDto } from "../dto/result-dto";
import type { GameRepo } from "../repo/game-repo";
import type { MediaRepo } from "../repo/media-repo";

export class StartUploadUseCase {
  private readonly gameRepo: GameRepo;
  private readonly mediaRepo: MediaRepo;

  constructor(gameRepo: GameRepo, mediaRepo: MediaRepo) {
    this.gameRepo = gameRepo;
    this.mediaRepo = mediaRepo;
  }

  async execute(input: {
    gameId: string;
    teamId: string;
    playerId: string;
    mediaId: string;
    contentType: string;
  }): Promise<ResultDto<{ url: string }, StartUploadRefusalDto>> {
    const { gameId, teamId, playerId, mediaId, contentType } = input;
    const game = await this.gameRepo.get(gameId);
    if (!game) return refuse("gameNotFound");
    const team = game.teams.find(({ id }) => id === teamId);
    if (!team) return refuse("teamNotFound");
    if (!team.players.some(({ id }) => id === playerId)) return refuse("playerNotFound");
    if (!isPhotoOrVideo(contentType)) return refuse("unsupportedFileType");

    return succeed({ url: await this.mediaRepo.createUploadUrl(gameId, teamId, mediaId, contentType) });
  }
}

function isPhotoOrVideo(contentType: string): boolean {
  return /^(image|video)\//i.test(contentType);
}
