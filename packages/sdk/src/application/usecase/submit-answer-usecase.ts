import { isRunning } from "../../domain/entity/game";
import type { SubmittedEvent } from "../../domain/entity/play-event";
import { fromAnswerDto } from "../dto/answer-dto";
import type { AnswerDto } from "../dto/answer-dto";
import type { SubmitAnswerRefusalDto } from "../dto/refusal-dto";
import { refuse, succeed } from "../dto/result-dto";
import type { ResultDto } from "../dto/result-dto";
import type { SubmissionStatusDto } from "../dto/submission-dto";
import type { ClockRepo } from "../repo/clock-repo";
import type { GameRepo } from "../repo/game-repo";
import type { HuntRepo } from "../repo/hunt-repo";
import type { PlayEventRepo } from "../repo/play-event-repo";
import { loadGame } from "./util/load-game";
import { calculateTeamProgress, getSubmissionStatus } from "./util/team-progress";

export class SubmitAnswerUseCase {
  private readonly huntRepo: HuntRepo;
  private readonly gameRepo: GameRepo;
  private readonly playEventRepo: PlayEventRepo;
  private readonly clockRepo: ClockRepo;

  constructor(huntRepo: HuntRepo, gameRepo: GameRepo, playEventRepo: PlayEventRepo, clockRepo: ClockRepo) {
    this.huntRepo = huntRepo;
    this.gameRepo = gameRepo;
    this.playEventRepo = playEventRepo;
    this.clockRepo = clockRepo;
  }

  async execute(input: {
    eventId: string;
    gameId: string;
    teamId: string;
    playerId: string;
    questId: string;
    answer: AnswerDto;
  }): Promise<ResultDto<{ status: SubmissionStatusDto }, SubmitAnswerRefusalDto>> {
    const { eventId, gameId, teamId, playerId, questId, answer } = input;
    const loaded = await loadGame(this.huntRepo, this.gameRepo, this.playEventRepo, this.clockRepo, gameId);
    if (!loaded) return refuse("gameNotFound");
    const { hunt, game, events, now } = loaded;

    const statusChanges = events.filter((event) => event.type === "statusChanged");
    const existing = events.filter((event) => event.type === "submitted").find(({ id }) => id === eventId);
    if (existing) return succeed({ status: getSubmissionStatus(hunt, existing, statusChanges) });

    const team = game.teams.find(({ id }) => id === teamId);
    if (!team) return refuse("teamNotFound");
    if (!team.players.some(({ id }) => id === playerId)) return refuse("playerNotFound");
    if (!isRunning(hunt, game, now)) return refuse("gameNotRunning");

    const { openQuests } = calculateTeamProgress(hunt, game, team, events, now);
    const open = openQuests.find(({ id }) => id === questId);
    if (!open) return refuse("questNotOpen");
    if (answer.type !== open.answerType) return refuse("wrongAnswerType");
    if (isEmpty(answer)) return refuse("emptyAnswer");

    const event: SubmittedEvent = {
      type: "submitted",
      id: eventId,
      gameId,
      teamId,
      playerId,
      questId,
      answer: fromAnswerDto(answer),
      at: now,
    };
    await this.playEventRepo.add(event);
    return succeed({ status: getSubmissionStatus(hunt, event, statusChanges) });
  }
}

function isEmpty(answer: AnswerDto): boolean {
  return answer.type === "media" ? answer.media.length === 0 : answer.text.trim() === "";
}
