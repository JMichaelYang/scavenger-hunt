import type { GameOverviewDto } from "../../application/dto/game-overview-dto";
import type { PlayerDto } from "../../application/dto/player-dto";
import type {
  ChangeGameEndRefusalDto,
  DrawTeamsRefusalDto,
  GetGameOverviewRefusalDto,
  OpenQuestRefusalDto,
  SetSubmissionStatusRefusalDto,
  StartGameRefusalDto,
} from "../../application/dto/refusal-dto";
import type { HostStatusDto } from "../../application/dto/submission-dto";
import type { TeamSetupDto } from "../../application/dto/team-setup-dto";
import { changeGameEndUseCase } from "../../application/usecase/change-game-end-usecase";
import { createGameUseCase } from "../../application/usecase/create-game-usecase";
import type { CreateGameResult } from "../../application/usecase/create-game-usecase";
import { drawTeamsUseCase } from "../../application/usecase/draw-teams-usecase";
import { getGameOverviewUseCase } from "../../application/usecase/get-game-overview-usecase";
import { openQuestUseCase } from "../../application/usecase/open-quest-usecase";
import { setSubmissionStatusUseCase } from "../../application/usecase/set-submission-status-usecase";
import { startGameUseCase } from "../../application/usecase/start-game-usecase";
import type { GameRepos } from "../../application/usecase/util/load-game";
import type { Result } from "../../application/usecase/util/result";

export class HostClient {
  private readonly repos: GameRepos;
  private readonly random: () => number;
  private readonly ids: { gameId: string };

  constructor(repos: GameRepos, random: () => number, ids: { gameId: string }) {
    this.repos = repos;
    this.random = random;
    this.ids = ids;
  }

  drawTeams(input: { players: PlayerDto[]; teamCount: number }): Result<PlayerDto[][], DrawTeamsRefusalDto> {
    return drawTeamsUseCase(this.random, input);
  }

  createGame(input: { huntId: string; teams: TeamSetupDto[] }): Promise<CreateGameResult> {
    return createGameUseCase(this.repos, { ...input, ...this.ids });
  }

  startGame(input: { startsAt?: number } = {}): Promise<Result<undefined, StartGameRefusalDto>> {
    return startGameUseCase(this.repos, { ...input, ...this.ids });
  }

  changeGameEnd(input: { endsAt?: number } = {}): Promise<Result<undefined, ChangeGameEndRefusalDto>> {
    return changeGameEndUseCase(this.repos, { ...input, ...this.ids });
  }

  openQuest(input: {
    requestId: string;
    teamId: string;
    questId: string;
  }): Promise<Result<undefined, OpenQuestRefusalDto>> {
    const { requestId, ...rest } = input;
    return openQuestUseCase(this.repos, { ...rest, ...this.ids, eventId: requestId });
  }

  setSubmissionStatus(input: {
    requestId: string;
    submissionId: string;
    status: HostStatusDto;
  }): Promise<Result<undefined, SetSubmissionStatusRefusalDto>> {
    const { requestId, ...rest } = input;
    return setSubmissionStatusUseCase(this.repos, { ...rest, ...this.ids, eventId: requestId });
  }

  getGameOverview(): Promise<Result<GameOverviewDto, GetGameOverviewRefusalDto>> {
    return getGameOverviewUseCase(this.repos, this.ids);
  }
}
