import type { GameSummaryDto } from "../../application/dto/game-summary-dto";
import type { HuntSummaryDto } from "../../application/dto/hunt-summary-dto";
import type { GetTeamRefusalDto } from "../../application/dto/refusal-dto";
import type { ResultDto } from "../../application/dto/result-dto";
import type { TeamDetailsDto } from "../../application/dto/team-details-dto";
import type { BuyHintUseCase } from "../../application/usecase/buy-hint-usecase";
import type { ChangeGameEndUseCase } from "../../application/usecase/change-game-end-usecase";
import type { CreateGameUseCase } from "../../application/usecase/create-game-usecase";
import type { DeleteGameUseCase } from "../../application/usecase/delete-game-usecase";
import type { DrawTeamsUseCase } from "../../application/usecase/draw-teams-usecase";
import type { GetGalleryUseCase } from "../../application/usecase/get-gallery-usecase";
import type { GetGameOverviewUseCase } from "../../application/usecase/get-game-overview-usecase";
import type { GetHostMediaUrlUseCase } from "../../application/usecase/get-host-media-url-usecase";
import type { GetPlayerMediaUrlUseCase } from "../../application/usecase/get-player-media-url-usecase";
import type { GetStandingsUseCase } from "../../application/usecase/get-standings-usecase";
import type { GetTeamUseCase } from "../../application/usecase/get-team-usecase";
import type { GetTeamProgressUseCase } from "../../application/usecase/get-team-progress-usecase";
import type { ListGamesUseCase } from "../../application/usecase/list-games-usecase";
import type { ListHuntsUseCase } from "../../application/usecase/list-hunts-usecase";
import type { OpenQuestUseCase } from "../../application/usecase/open-quest-usecase";
import type { SetSubmissionStatusUseCase } from "../../application/usecase/set-submission-status-usecase";
import type { StartGameUseCase } from "../../application/usecase/start-game-usecase";
import type { StartUploadUseCase } from "../../application/usecase/start-upload-usecase";
import type { SubmitAnswerUseCase } from "../../application/usecase/submit-answer-usecase";
import { HostClient } from "./host-client";
import { PlayerClient } from "./player-client";

export class Sdk {
  private readonly listHuntsUseCase: ListHuntsUseCase;
  private readonly listGamesUseCase: ListGamesUseCase;
  private readonly getTeamUseCase: GetTeamUseCase;
  private readonly getTeamProgressUseCase: GetTeamProgressUseCase;
  private readonly submitAnswerUseCase: SubmitAnswerUseCase;
  private readonly buyHintUseCase: BuyHintUseCase;
  private readonly startUploadUseCase: StartUploadUseCase;
  private readonly getPlayerMediaUrlUseCase: GetPlayerMediaUrlUseCase;
  private readonly getGalleryUseCase: GetGalleryUseCase;
  private readonly getStandingsUseCase: GetStandingsUseCase;
  private readonly drawTeamsUseCase: DrawTeamsUseCase;
  private readonly createGameUseCase: CreateGameUseCase;
  private readonly startGameUseCase: StartGameUseCase;
  private readonly changeGameEndUseCase: ChangeGameEndUseCase;
  private readonly deleteGameUseCase: DeleteGameUseCase;
  private readonly openQuestUseCase: OpenQuestUseCase;
  private readonly setSubmissionStatusUseCase: SetSubmissionStatusUseCase;
  private readonly getGameOverviewUseCase: GetGameOverviewUseCase;
  private readonly getHostMediaUrlUseCase: GetHostMediaUrlUseCase;

  constructor(
    listHuntsUseCase: ListHuntsUseCase,
    listGamesUseCase: ListGamesUseCase,
    getTeamUseCase: GetTeamUseCase,
    getTeamProgressUseCase: GetTeamProgressUseCase,
    submitAnswerUseCase: SubmitAnswerUseCase,
    buyHintUseCase: BuyHintUseCase,
    startUploadUseCase: StartUploadUseCase,
    getPlayerMediaUrlUseCase: GetPlayerMediaUrlUseCase,
    getGalleryUseCase: GetGalleryUseCase,
    getStandingsUseCase: GetStandingsUseCase,
    drawTeamsUseCase: DrawTeamsUseCase,
    createGameUseCase: CreateGameUseCase,
    startGameUseCase: StartGameUseCase,
    changeGameEndUseCase: ChangeGameEndUseCase,
    deleteGameUseCase: DeleteGameUseCase,
    openQuestUseCase: OpenQuestUseCase,
    setSubmissionStatusUseCase: SetSubmissionStatusUseCase,
    getGameOverviewUseCase: GetGameOverviewUseCase,
    getHostMediaUrlUseCase: GetHostMediaUrlUseCase,
  ) {
    this.listHuntsUseCase = listHuntsUseCase;
    this.listGamesUseCase = listGamesUseCase;
    this.getTeamUseCase = getTeamUseCase;
    this.getTeamProgressUseCase = getTeamProgressUseCase;
    this.submitAnswerUseCase = submitAnswerUseCase;
    this.buyHintUseCase = buyHintUseCase;
    this.startUploadUseCase = startUploadUseCase;
    this.getPlayerMediaUrlUseCase = getPlayerMediaUrlUseCase;
    this.getGalleryUseCase = getGalleryUseCase;
    this.getStandingsUseCase = getStandingsUseCase;
    this.drawTeamsUseCase = drawTeamsUseCase;
    this.createGameUseCase = createGameUseCase;
    this.startGameUseCase = startGameUseCase;
    this.changeGameEndUseCase = changeGameEndUseCase;
    this.deleteGameUseCase = deleteGameUseCase;
    this.openQuestUseCase = openQuestUseCase;
    this.setSubmissionStatusUseCase = setSubmissionStatusUseCase;
    this.getGameOverviewUseCase = getGameOverviewUseCase;
    this.getHostMediaUrlUseCase = getHostMediaUrlUseCase;
  }

  listHunts(): Promise<ResultDto<HuntSummaryDto[], never>> {
    return this.listHuntsUseCase.execute();
  }

  listGames(): Promise<ResultDto<GameSummaryDto[], never>> {
    return this.listGamesUseCase.execute();
  }

  getTeam(input: { gameId: string; teamId: string }): Promise<ResultDto<TeamDetailsDto, GetTeamRefusalDto>> {
    return this.getTeamUseCase.execute(input);
  }

  player(input: { gameId: string; teamId: string; playerId: string }): PlayerClient {
    const { gameId, teamId, playerId } = input;
    return new PlayerClient(
      this.getTeamProgressUseCase,
      this.submitAnswerUseCase,
      this.buyHintUseCase,
      this.startUploadUseCase,
      this.getPlayerMediaUrlUseCase,
      this.getGalleryUseCase,
      this.getStandingsUseCase,
      { gameId, teamId, playerId },
    );
  }

  host(input: { gameId: string }): HostClient {
    const { gameId } = input;
    return new HostClient(
      this.drawTeamsUseCase,
      this.createGameUseCase,
      this.startGameUseCase,
      this.changeGameEndUseCase,
      this.deleteGameUseCase,
      this.openQuestUseCase,
      this.setSubmissionStatusUseCase,
      this.getGameOverviewUseCase,
      this.getHostMediaUrlUseCase,
      { gameId },
    );
  }
}
