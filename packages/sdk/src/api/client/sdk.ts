import type { GetTeamRefusalDto } from "../../application/dto/refusal-dto";
import type { ResultDto } from "../../application/dto/result-dto";
import type { TeamDetailsDto } from "../../application/dto/team-details-dto";
import type { BuyHintUseCase } from "../../application/usecase/buy-hint-usecase";
import type { ChangeGameEndUseCase } from "../../application/usecase/change-game-end-usecase";
import type { CreateGameUseCase } from "../../application/usecase/create-game-usecase";
import type { DrawTeamsUseCase } from "../../application/usecase/draw-teams-usecase";
import type { GetGameOverviewUseCase } from "../../application/usecase/get-game-overview-usecase";
import type { GetStandingsUseCase } from "../../application/usecase/get-standings-usecase";
import type { GetTeamUseCase } from "../../application/usecase/get-team-usecase";
import type { GetTeamProgressUseCase } from "../../application/usecase/get-team-progress-usecase";
import type { OpenQuestUseCase } from "../../application/usecase/open-quest-usecase";
import type { SetSubmissionStatusUseCase } from "../../application/usecase/set-submission-status-usecase";
import type { StartGameUseCase } from "../../application/usecase/start-game-usecase";
import type { StartUploadUseCase } from "../../application/usecase/start-upload-usecase";
import type { SubmitAnswerUseCase } from "../../application/usecase/submit-answer-usecase";
import { HostClient } from "./host-client";
import { PlayerClient } from "./player-client";

export class Sdk {
  private readonly getTeamUseCase: GetTeamUseCase;
  private readonly getTeamProgressUseCase: GetTeamProgressUseCase;
  private readonly submitAnswerUseCase: SubmitAnswerUseCase;
  private readonly buyHintUseCase: BuyHintUseCase;
  private readonly startUploadUseCase: StartUploadUseCase;
  private readonly getStandingsUseCase: GetStandingsUseCase;
  private readonly drawTeamsUseCase: DrawTeamsUseCase;
  private readonly createGameUseCase: CreateGameUseCase;
  private readonly startGameUseCase: StartGameUseCase;
  private readonly changeGameEndUseCase: ChangeGameEndUseCase;
  private readonly openQuestUseCase: OpenQuestUseCase;
  private readonly setSubmissionStatusUseCase: SetSubmissionStatusUseCase;
  private readonly getGameOverviewUseCase: GetGameOverviewUseCase;

  constructor(
    getTeamUseCase: GetTeamUseCase,
    getTeamProgressUseCase: GetTeamProgressUseCase,
    submitAnswerUseCase: SubmitAnswerUseCase,
    buyHintUseCase: BuyHintUseCase,
    startUploadUseCase: StartUploadUseCase,
    getStandingsUseCase: GetStandingsUseCase,
    drawTeamsUseCase: DrawTeamsUseCase,
    createGameUseCase: CreateGameUseCase,
    startGameUseCase: StartGameUseCase,
    changeGameEndUseCase: ChangeGameEndUseCase,
    openQuestUseCase: OpenQuestUseCase,
    setSubmissionStatusUseCase: SetSubmissionStatusUseCase,
    getGameOverviewUseCase: GetGameOverviewUseCase,
  ) {
    this.getTeamUseCase = getTeamUseCase;
    this.getTeamProgressUseCase = getTeamProgressUseCase;
    this.submitAnswerUseCase = submitAnswerUseCase;
    this.buyHintUseCase = buyHintUseCase;
    this.startUploadUseCase = startUploadUseCase;
    this.getStandingsUseCase = getStandingsUseCase;
    this.drawTeamsUseCase = drawTeamsUseCase;
    this.createGameUseCase = createGameUseCase;
    this.startGameUseCase = startGameUseCase;
    this.changeGameEndUseCase = changeGameEndUseCase;
    this.openQuestUseCase = openQuestUseCase;
    this.setSubmissionStatusUseCase = setSubmissionStatusUseCase;
    this.getGameOverviewUseCase = getGameOverviewUseCase;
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
      this.openQuestUseCase,
      this.setSubmissionStatusUseCase,
      this.getGameOverviewUseCase,
      { gameId },
    );
  }
}
