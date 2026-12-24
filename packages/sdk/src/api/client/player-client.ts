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
import type { BuyHintUseCase } from "../../application/usecase/buy-hint-usecase";
import type { GetStandingsUseCase } from "../../application/usecase/get-standings-usecase";
import type { GetTeamProgressUseCase } from "../../application/usecase/get-team-progress-usecase";
import type { SubmitAnswerUseCase } from "../../application/usecase/submit-answer-usecase";

interface PlayerUseCases {
  getTeamProgress: GetTeamProgressUseCase;
  submitAnswer: SubmitAnswerUseCase;
  buyHint: BuyHintUseCase;
  getStandings: GetStandingsUseCase;
}

export class PlayerClient {
  private readonly useCases: PlayerUseCases;
  private readonly ids: { gameId: string; teamId: string; playerId: string };

  constructor(useCases: PlayerUseCases, ids: { gameId: string; teamId: string; playerId: string }) {
    this.useCases = useCases;
    this.ids = ids;
  }

  getProgress(): Promise<ResultDto<TeamProgressDto, GetTeamProgressRefusalDto>> {
    const { gameId, teamId } = this.ids;
    return this.useCases.getTeamProgress.execute({ gameId, teamId });
  }

  submitAnswer(input: {
    requestId: string;
    questId: string;
    answer: AnswerDto;
  }): Promise<ResultDto<{ status: SubmissionStatusDto }, SubmitAnswerRefusalDto>> {
    const { requestId, questId, answer } = input;
    return this.useCases.submitAnswer.execute({ ...this.ids, eventId: requestId, questId, answer });
  }

  buyHint(input: {
    requestId: string;
    questId: string;
    hintId: string;
  }): Promise<ResultDto<HintDto, BuyHintRefusalDto>> {
    const { requestId, questId, hintId } = input;
    return this.useCases.buyHint.execute({ ...this.ids, eventId: requestId, questId, hintId });
  }

  getStandings(): Promise<ResultDto<StandingDto[], GetStandingsRefusalDto>> {
    const { gameId } = this.ids;
    return this.useCases.getStandings.execute({ gameId });
  }
}
