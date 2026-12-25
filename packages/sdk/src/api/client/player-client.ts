import type { AnswerDto } from "../../application/dto/answer-dto";
import type { HintDto } from "../../application/dto/hint-dto";
import type {
  BuyHintRefusalDto,
  GetGalleryRefusalDto,
  GetPlayerMediaUrlRefusalDto,
  GetStandingsRefusalDto,
  GetTeamProgressRefusalDto,
  StartUploadRefusalDto,
  SubmitAnswerRefusalDto,
} from "../../application/dto/refusal-dto";
import type { ResultDto } from "../../application/dto/result-dto";
import type { StandingDto } from "../../application/dto/standing-dto";
import type { SubmissionStatusDto } from "../../application/dto/submission-dto";
import type { TeamGalleryDto } from "../../application/dto/team-gallery-dto";
import type { TeamProgressDto } from "../../application/dto/team-progress-dto";
import type { BuyHintUseCase } from "../../application/usecase/buy-hint-usecase";
import type { GetGalleryUseCase } from "../../application/usecase/get-gallery-usecase";
import type { GetPlayerMediaUrlUseCase } from "../../application/usecase/get-player-media-url-usecase";
import type { GetStandingsUseCase } from "../../application/usecase/get-standings-usecase";
import type { GetTeamProgressUseCase } from "../../application/usecase/get-team-progress-usecase";
import type { StartUploadUseCase } from "../../application/usecase/start-upload-usecase";
import type { SubmitAnswerUseCase } from "../../application/usecase/submit-answer-usecase";

export class PlayerClient {
  private readonly getTeamProgressUseCase: GetTeamProgressUseCase;
  private readonly submitAnswerUseCase: SubmitAnswerUseCase;
  private readonly buyHintUseCase: BuyHintUseCase;
  private readonly startUploadUseCase: StartUploadUseCase;
  private readonly getPlayerMediaUrlUseCase: GetPlayerMediaUrlUseCase;
  private readonly getGalleryUseCase: GetGalleryUseCase;
  private readonly getStandingsUseCase: GetStandingsUseCase;
  private readonly ids: { gameId: string; teamId: string; playerId: string };

  constructor(
    getTeamProgressUseCase: GetTeamProgressUseCase,
    submitAnswerUseCase: SubmitAnswerUseCase,
    buyHintUseCase: BuyHintUseCase,
    startUploadUseCase: StartUploadUseCase,
    getPlayerMediaUrlUseCase: GetPlayerMediaUrlUseCase,
    getGalleryUseCase: GetGalleryUseCase,
    getStandingsUseCase: GetStandingsUseCase,
    ids: { gameId: string; teamId: string; playerId: string },
  ) {
    this.getTeamProgressUseCase = getTeamProgressUseCase;
    this.submitAnswerUseCase = submitAnswerUseCase;
    this.buyHintUseCase = buyHintUseCase;
    this.startUploadUseCase = startUploadUseCase;
    this.getPlayerMediaUrlUseCase = getPlayerMediaUrlUseCase;
    this.getGalleryUseCase = getGalleryUseCase;
    this.getStandingsUseCase = getStandingsUseCase;
    this.ids = ids;
  }

  getProgress(): Promise<ResultDto<TeamProgressDto, GetTeamProgressRefusalDto>> {
    const { gameId, teamId } = this.ids;
    return this.getTeamProgressUseCase.execute({ gameId, teamId });
  }

  submitAnswer(input: {
    requestId: string;
    questId: string;
    answer: AnswerDto;
  }): Promise<ResultDto<{ status: SubmissionStatusDto }, SubmitAnswerRefusalDto>> {
    const { requestId, questId, answer } = input;
    return this.submitAnswerUseCase.execute({ ...this.ids, eventId: requestId, questId, answer });
  }

  buyHint(input: {
    requestId: string;
    questId: string;
    hintId: string;
  }): Promise<ResultDto<HintDto, BuyHintRefusalDto>> {
    const { requestId, questId, hintId } = input;
    return this.buyHintUseCase.execute({ ...this.ids, eventId: requestId, questId, hintId });
  }

  startUpload(input: {
    mediaId: string;
    contentType: string;
  }): Promise<ResultDto<{ url: string }, StartUploadRefusalDto>> {
    const { mediaId, contentType } = input;
    return this.startUploadUseCase.execute({ ...this.ids, mediaId, contentType });
  }

  getMediaUrl(input: {
    teamId: string;
    mediaId: string;
  }): Promise<ResultDto<{ url: string }, GetPlayerMediaUrlRefusalDto>> {
    const { gameId, teamId: viewerTeamId, playerId } = this.ids;
    const { teamId: ownerTeamId, mediaId } = input;
    return this.getPlayerMediaUrlUseCase.execute({ gameId, viewerTeamId, playerId, ownerTeamId, mediaId });
  }

  getGallery(): Promise<ResultDto<TeamGalleryDto[], GetGalleryRefusalDto>> {
    return this.getGalleryUseCase.execute(this.ids);
  }

  getStandings(): Promise<ResultDto<StandingDto[], GetStandingsRefusalDto>> {
    const { gameId } = this.ids;
    return this.getStandingsUseCase.execute({ gameId });
  }
}
