import type { GameOverviewDto } from "../../application/dto/game-overview-dto";
import type { PlayerDto } from "../../application/dto/player-dto";
import type {
  ChangeGameEndRefusalDto,
  CreateGameRefusalDto,
  DrawTeamsRefusalDto,
  GetGameOverviewRefusalDto,
  OpenQuestRefusalDto,
  SetSubmissionStatusRefusalDto,
  StartGameRefusalDto,
} from "../../application/dto/refusal-dto";
import type { ResultDto } from "../../application/dto/result-dto";
import type { HostStatusDto } from "../../application/dto/submission-dto";
import type { TeamSetupDto } from "../../application/dto/team-setup-dto";
import type { ChangeGameEndUseCase } from "../../application/usecase/change-game-end-usecase";
import type { CreateGameUseCase } from "../../application/usecase/create-game-usecase";
import type { DrawTeamsUseCase } from "../../application/usecase/draw-teams-usecase";
import type { GetGameOverviewUseCase } from "../../application/usecase/get-game-overview-usecase";
import type { OpenQuestUseCase } from "../../application/usecase/open-quest-usecase";
import type { SetSubmissionStatusUseCase } from "../../application/usecase/set-submission-status-usecase";
import type { StartGameUseCase } from "../../application/usecase/start-game-usecase";

export interface HostUseCases {
  drawTeams: DrawTeamsUseCase;
  createGame: CreateGameUseCase;
  startGame: StartGameUseCase;
  changeGameEnd: ChangeGameEndUseCase;
  openQuest: OpenQuestUseCase;
  setSubmissionStatus: SetSubmissionStatusUseCase;
  getGameOverview: GetGameOverviewUseCase;
}

export class HostClient {
  private readonly useCases: HostUseCases;
  private readonly ids: { gameId: string };

  constructor(useCases: HostUseCases, ids: { gameId: string }) {
    this.useCases = useCases;
    this.ids = ids;
  }

  drawTeams(input: { players: PlayerDto[]; teamCount: number }): ResultDto<PlayerDto[][], DrawTeamsRefusalDto> {
    return this.useCases.drawTeams.execute(input);
  }

  createGame(input: { huntId: string; teams: TeamSetupDto[] }): Promise<ResultDto<undefined, CreateGameRefusalDto>> {
    return this.useCases.createGame.execute({ ...input, ...this.ids });
  }

  startGame(input: { startsAt?: number } = {}): Promise<ResultDto<undefined, StartGameRefusalDto>> {
    return this.useCases.startGame.execute({ ...input, ...this.ids });
  }

  changeGameEnd(input: { endsAt?: number } = {}): Promise<ResultDto<undefined, ChangeGameEndRefusalDto>> {
    return this.useCases.changeGameEnd.execute({ ...input, ...this.ids });
  }

  openQuest(input: {
    requestId: string;
    teamId: string;
    questId: string;
  }): Promise<ResultDto<undefined, OpenQuestRefusalDto>> {
    const { requestId, teamId, questId } = input;
    return this.useCases.openQuest.execute({ ...this.ids, eventId: requestId, teamId, questId });
  }

  setSubmissionStatus(input: {
    requestId: string;
    submissionId: string;
    status: HostStatusDto;
  }): Promise<ResultDto<undefined, SetSubmissionStatusRefusalDto>> {
    const { requestId, submissionId, status } = input;
    return this.useCases.setSubmissionStatus.execute({ ...this.ids, eventId: requestId, submissionId, status });
  }

  getGameOverview(): Promise<ResultDto<GameOverviewDto, GetGameOverviewRefusalDto>> {
    return this.useCases.getGameOverview.execute(this.ids);
  }
}
