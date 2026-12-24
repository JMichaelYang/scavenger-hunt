import type { SetSubmissionStatusRefusalDto } from "../dto/refusal-dto";
import { refuse, succeed } from "../dto/result-dto";
import type { ResultDto } from "../dto/result-dto";
import type { HostStatusDto } from "../dto/submission-dto";
import type { ClockRepo } from "../repo/clock-repo";
import type { GameRepo } from "../repo/game-repo";
import type { HuntRepo } from "../repo/hunt-repo";
import type { PlayEventRepo } from "../repo/play-event-repo";
import { loadGame } from "./util/load-game";
import { getSubmissionStatus } from "./util/team-progress";

export class SetSubmissionStatusUseCase {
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
    submissionId: string;
    status: HostStatusDto;
  }): Promise<ResultDto<undefined, SetSubmissionStatusRefusalDto>> {
    const { eventId, gameId, submissionId, status } = input;
    const loaded = await loadGame(this.huntRepo, this.gameRepo, this.playEventRepo, this.clockRepo, gameId);
    if (!loaded) return refuse("gameNotFound");
    const { hunt, events, now } = loaded;
    if (events.some((event) => event.id === eventId)) return succeed(undefined);

    const submission = events.filter((event) => event.type === "submitted").find(({ id }) => id === submissionId);
    if (!submission) return refuse("submissionNotFound");

    const statusChanges = events.filter((event) => event.type === "statusChanged");
    if (getSubmissionStatus(hunt, submission, statusChanges) === status) return succeed(undefined);

    const { teamId } = submission;
    await this.playEventRepo.add({ type: "statusChanged", id: eventId, gameId, teamId, submissionId, status, at: now });
    return succeed(undefined);
  }
}
