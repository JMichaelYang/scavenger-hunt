import { Sdk } from "../api/client/sdk";
import { fromHuntSetupDto } from "../application/dto/hunt-setup-dto";
import type { HuntSetupDto } from "../application/dto/hunt-setup-dto";
import type { ClockRepo } from "../application/repo/clock-repo";
import type { GameRepo } from "../application/repo/game-repo";
import type { MediaRepo } from "../application/repo/media-repo";
import type { PlayEventRepo } from "../application/repo/play-event-repo";
import type { RandomRepo } from "../application/repo/random-repo";
import { BuyHintUseCase } from "../application/usecase/buy-hint-usecase";
import { ChangeGameEndUseCase } from "../application/usecase/change-game-end-usecase";
import { CreateGameUseCase } from "../application/usecase/create-game-usecase";
import { DeleteGameUseCase } from "../application/usecase/delete-game-usecase";
import { DrawTeamsUseCase } from "../application/usecase/draw-teams-usecase";
import { GetGalleryUseCase } from "../application/usecase/get-gallery-usecase";
import { GetGameOverviewUseCase } from "../application/usecase/get-game-overview-usecase";
import { GetHostMediaUrlUseCase } from "../application/usecase/get-host-media-url-usecase";
import { GetPlayerMediaUrlUseCase } from "../application/usecase/get-player-media-url-usecase";
import { GetStandingsUseCase } from "../application/usecase/get-standings-usecase";
import { GetTeamUseCase } from "../application/usecase/get-team-usecase";
import { GetTeamProgressUseCase } from "../application/usecase/get-team-progress-usecase";
import { ListGamesUseCase } from "../application/usecase/list-games-usecase";
import { ListHuntsUseCase } from "../application/usecase/list-hunts-usecase";
import { OpenQuestUseCase } from "../application/usecase/open-quest-usecase";
import { SetSubmissionStatusUseCase } from "../application/usecase/set-submission-status-usecase";
import { StartGameUseCase } from "../application/usecase/start-game-usecase";
import { StartUploadUseCase } from "../application/usecase/start-upload-usecase";
import { SubmitAnswerUseCase } from "../application/usecase/submit-answer-usecase";
import { D1GameRepo } from "../data/repo/d1-game-repo";
import { D1PlayEventRepo } from "../data/repo/d1-play-event-repo";
import { InMemoryGameRepo } from "../data/repo/in-memory-game-repo";
import { InMemoryHuntRepo } from "../data/repo/in-memory-hunt-repo";
import { InMemoryPlayEventRepo } from "../data/repo/in-memory-play-event-repo";
import { R2MediaRepo } from "../data/repo/r2-media-repo";
import { SystemClockRepo } from "../data/repo/system-clock-repo";
import { SystemRandomRepo } from "../data/repo/system-random-repo";
import { UnconfiguredMediaRepo } from "../data/repo/unconfigured-media-repo";
import { D1Source } from "../data/source/d1-source";
import type { Database } from "../data/source/d1-source";
import { R2Source } from "../data/source/r2-source";

export function createSdk(options: {
  hunts: HuntSetupDto[];
  database?: Database;
  fileStorage?: { bucketUrl: string; accessKeyId: string; secretAccessKey: string };
  now?: () => number;
  random?: () => number;
}): Sdk {
  const { hunts, database, fileStorage, now, random } = options;

  const d1Source = database && new D1Source(database);
  const r2Source = fileStorage && new R2Source(fileStorage);

  const clockRepo: ClockRepo = now ? { now: async () => now() } : new SystemClockRepo();
  const randomRepo: RandomRepo = random ? { next: random } : new SystemRandomRepo();

  const huntRepo = new InMemoryHuntRepo(hunts.map(fromHuntSetupDto));
  const gameRepo: GameRepo = d1Source ? new D1GameRepo(d1Source) : new InMemoryGameRepo();
  const playEventRepo: PlayEventRepo = d1Source ? new D1PlayEventRepo(d1Source) : new InMemoryPlayEventRepo();
  const mediaRepo: MediaRepo = r2Source ? new R2MediaRepo(r2Source) : new UnconfiguredMediaRepo();

  const listHuntsUseCase = new ListHuntsUseCase(huntRepo);
  const listGamesUseCase = new ListGamesUseCase(huntRepo, gameRepo);
  const getTeamUseCase = new GetTeamUseCase(huntRepo, gameRepo);
  const getTeamProgressUseCase = new GetTeamProgressUseCase(huntRepo, gameRepo, playEventRepo, clockRepo);
  const submitAnswerUseCase = new SubmitAnswerUseCase(huntRepo, gameRepo, playEventRepo, clockRepo);
  const buyHintUseCase = new BuyHintUseCase(huntRepo, gameRepo, playEventRepo, clockRepo);
  const startUploadUseCase = new StartUploadUseCase(gameRepo, mediaRepo);
  const getPlayerMediaUrlUseCase = new GetPlayerMediaUrlUseCase(
    huntRepo,
    gameRepo,
    playEventRepo,
    clockRepo,
    mediaRepo,
  );
  const getGalleryUseCase = new GetGalleryUseCase(huntRepo, gameRepo, playEventRepo, clockRepo);
  const getStandingsUseCase = new GetStandingsUseCase(huntRepo, gameRepo, playEventRepo, clockRepo);
  const drawTeamsUseCase = new DrawTeamsUseCase(randomRepo);
  const createGameUseCase = new CreateGameUseCase(huntRepo, gameRepo);
  const startGameUseCase = new StartGameUseCase(gameRepo, clockRepo);
  const changeGameEndUseCase = new ChangeGameEndUseCase(gameRepo, clockRepo);
  const deleteGameUseCase = new DeleteGameUseCase(huntRepo, gameRepo, playEventRepo, mediaRepo, clockRepo);
  const openQuestUseCase = new OpenQuestUseCase(huntRepo, gameRepo, playEventRepo, clockRepo);
  const setSubmissionStatusUseCase = new SetSubmissionStatusUseCase(huntRepo, gameRepo, playEventRepo, clockRepo);
  const getGameOverviewUseCase = new GetGameOverviewUseCase(huntRepo, gameRepo, playEventRepo, clockRepo);
  const getHostMediaUrlUseCase = new GetHostMediaUrlUseCase(
    huntRepo,
    gameRepo,
    playEventRepo,
    clockRepo,
    mediaRepo,
  );

  return new Sdk(
    listHuntsUseCase,
    listGamesUseCase,
    getTeamUseCase,
    getTeamProgressUseCase,
    submitAnswerUseCase,
    buyHintUseCase,
    startUploadUseCase,
    getPlayerMediaUrlUseCase,
    getGalleryUseCase,
    getStandingsUseCase,
    drawTeamsUseCase,
    createGameUseCase,
    startGameUseCase,
    changeGameEndUseCase,
    deleteGameUseCase,
    openQuestUseCase,
    setSubmissionStatusUseCase,
    getGameOverviewUseCase,
    getHostMediaUrlUseCase,
  );
}
