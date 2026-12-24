import type { AnswerDto } from "../../application/dto/answer-dto";
import type { HintDto } from "../../application/dto/hint-dto";
import type {
  BuyHintRefusalDto,
  GetStandingsRefusalDto,
  GetTeamProgressRefusalDto,
  SubmitAnswerRefusalDto,
} from "../../application/dto/refusal-dto";
import type { ResultDto } from "../../application/dto/result-dto";
import type { StandingDto } from "../../application/dto/standing-dto";
import type { SubmissionStatusDto } from "../../application/dto/submission-dto";
import type { TeamProgressDto } from "../../application/dto/team-progress-dto";
import { buyHintUseCase } from "../../application/usecase/buy-hint-usecase";
import { getStandingsUseCase } from "../../application/usecase/get-standings-usecase";
import { getTeamProgressUseCase } from "../../application/usecase/get-team-progress-usecase";
import { submitAnswerUseCase } from "../../application/usecase/submit-answer-usecase";
import type { GameRepos } from "../../application/usecase/util/load-game";

export class PlayerClient {
  private readonly repos: GameRepos;
  private readonly ids: { gameId: string; teamId: string; playerId: string };

  constructor(repos: GameRepos, ids: { gameId: string; teamId: string; playerId: string }) {
    this.repos = repos;
    this.ids = ids;
  }

  getProgress(): Promise<ResultDto<TeamProgressDto, GetTeamProgressRefusalDto>> {
    const { gameId, teamId } = this.ids;
    return getTeamProgressUseCase(this.repos, { gameId, teamId });
  }

  submitAnswer(input: {
    requestId: string;
    questId: string;
    answer: AnswerDto;
  }): Promise<ResultDto<{ status: SubmissionStatusDto }, SubmitAnswerRefusalDto>> {
    const { requestId, questId, answer } = input;
    return submitAnswerUseCase(this.repos, { ...this.ids, eventId: requestId, questId, answer });
  }

  buyHint(input: {
    requestId: string;
    questId: string;
    hintId: string;
  }): Promise<ResultDto<HintDto, BuyHintRefusalDto>> {
    const { requestId, questId, hintId } = input;
    return buyHintUseCase(this.repos, { ...this.ids, eventId: requestId, questId, hintId });
  }

  getStandings(): Promise<ResultDto<StandingDto[], GetStandingsRefusalDto>> {
    const { gameId } = this.ids;
    return getStandingsUseCase(this.repos, { gameId });
  }
}
