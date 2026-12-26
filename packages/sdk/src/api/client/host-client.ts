import type { GameOverviewDto } from "../../application/dto/game-overview-dto";
import type { PlayerDto } from "../../application/dto/player-dto";
import type {
  ChangeGameEndRefusalDto,
  CreateGameRefusalDto,
  DeleteGameRefusalDto,
  DrawTeamsRefusalDto,
  GetGameOverviewRefusalDto,
  GetHostMediaUrlRefusalDto,
  OpenQuestRefusalDto,
  SetSubmissionStatusRefusalDto,
  StartGameRefusalDto,
} from "../../application/dto/refusal-dto";
import type { ResultDto } from "../../application/dto/result-dto";
import type { HostStatusDto } from "../../application/dto/submission-dto";
import type { TeamSetupDto } from "../../application/dto/team-setup-dto";
import type { ChangeGameEndUseCase } from "../../application/usecase/change-game-end-usecase";
import type { CreateGameUseCase } from "../../application/usecase/create-game-usecase";
import type { DeleteGameUseCase } from "../../application/usecase/delete-game-usecase";
import type { DrawTeamsUseCase } from "../../application/usecase/draw-teams-usecase";
import type { GetGameOverviewUseCase } from "../../application/usecase/get-game-overview-usecase";
import type { GetHostMediaUrlUseCase } from "../../application/usecase/get-host-media-url-usecase";
import type { OpenQuestUseCase } from "../../application/usecase/open-quest-usecase";
import type { SetSubmissionStatusUseCase } from "../../application/usecase/set-submission-status-usecase";
import type { StartGameUseCase } from "../../application/usecase/start-game-usecase";

export class HostClient {
  private readonly drawTeamsUseCase: DrawTeamsUseCase;
  private readonly createGameUseCase: CreateGameUseCase;
  private readonly startGameUseCase: StartGameUseCase;
  private readonly changeGameEndUseCase: ChangeGameEndUseCase;
  private readonly deleteGameUseCase: DeleteGameUseCase;
  private readonly openQuestUseCase: OpenQuestUseCase;
  private readonly setSubmissionStatusUseCase: SetSubmissionStatusUseCase;
  private readonly getGameOverviewUseCase: GetGameOverviewUseCase;
  private readonly getHostMediaUrlUseCase: GetHostMediaUrlUseCase;
  private readonly ids: { gameId: string };

  constructor(
    drawTeamsUseCase: DrawTeamsUseCase,
    createGameUseCase: CreateGameUseCase,
    startGameUseCase: StartGameUseCase,
    changeGameEndUseCase: ChangeGameEndUseCase,
    deleteGameUseCase: DeleteGameUseCase,
    openQuestUseCase: OpenQuestUseCase,
    setSubmissionStatusUseCase: SetSubmissionStatusUseCase,
    getGameOverviewUseCase: GetGameOverviewUseCase,
    getHostMediaUrlUseCase: GetHostMediaUrlUseCase,
    ids: { gameId: string },
  ) {
    this.drawTeamsUseCase = drawTeamsUseCase;
    this.createGameUseCase = createGameUseCase;
    this.startGameUseCase = startGameUseCase;
    this.changeGameEndUseCase = changeGameEndUseCase;
    this.deleteGameUseCase = deleteGameUseCase;
    this.openQuestUseCase = openQuestUseCase;
    this.setSubmissionStatusUseCase = setSubmissionStatusUseCase;
    this.getGameOverviewUseCase = getGameOverviewUseCase;
    this.getHostMediaUrlUseCase = getHostMediaUrlUseCase;
    this.ids = ids;
  }

  drawTeams(input: { players: PlayerDto[]; teamCount: number }): ResultDto<PlayerDto[][], DrawTeamsRefusalDto> {
    return this.drawTeamsUseCase.execute(input);
  }

  createGame(input: { huntId: string; teams: TeamSetupDto[] }): Promise<ResultDto<undefined, CreateGameRefusalDto>> {
    return this.createGameUseCase.execute({ ...input, ...this.ids });
  }

  startGame(input: { startsAt?: number } = {}): Promise<ResultDto<undefined, StartGameRefusalDto>> {
    return this.startGameUseCase.execute({ ...input, ...this.ids });
  }

  changeGameEnd(input: { endsAt?: number } = {}): Promise<ResultDto<undefined, ChangeGameEndRefusalDto>> {
    return this.changeGameEndUseCase.execute({ ...input, ...this.ids });
  }

  deleteGame(): Promise<ResultDto<undefined, DeleteGameRefusalDto>> {
    return this.deleteGameUseCase.execute(this.ids);
  }

  openQuest(input: {
    requestId: string;
    teamId: string;
    questId: string;
  }): Promise<ResultDto<undefined, OpenQuestRefusalDto>> {
    const { requestId, teamId, questId } = input;
    return this.openQuestUseCase.execute({ ...this.ids, eventId: requestId, teamId, questId });
  }

  setSubmissionStatus(input: {
    requestId: string;
    submissionId: string;
    status: HostStatusDto;
  }): Promise<ResultDto<undefined, SetSubmissionStatusRefusalDto>> {
    const { requestId, submissionId, status } = input;
    return this.setSubmissionStatusUseCase.execute({ ...this.ids, eventId: requestId, submissionId, status });
  }

  getGameOverview(): Promise<ResultDto<GameOverviewDto, GetGameOverviewRefusalDto>> {
    return this.getGameOverviewUseCase.execute(this.ids);
  }

  getMediaUrl(input: {
    teamId: string;
    mediaId: string;
  }): Promise<ResultDto<{ url: string }, GetHostMediaUrlRefusalDto>> {
    const { teamId, mediaId } = input;
    return this.getHostMediaUrlUseCase.execute({ ...this.ids, teamId, mediaId });
  }
}
