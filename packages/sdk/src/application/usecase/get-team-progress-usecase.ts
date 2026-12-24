import type { GetTeamProgressRefusalDto } from "../dto/refusal-dto";
import { refuse, succeed } from "../dto/result-dto";
import type { ResultDto } from "../dto/result-dto";
import type { TeamProgressDto } from "../dto/team-progress-dto";
import type { ClockRepo } from "../repo/clock-repo";
import type { GameRepo } from "../repo/game-repo";
import type { HuntRepo } from "../repo/hunt-repo";
import type { PlayEventRepo } from "../repo/play-event-repo";
import { loadGame } from "./util/load-game";
import { calculateTeamProgress } from "./util/team-progress";

export class GetTeamProgressUseCase {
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
    gameId: string;
    teamId: string;
  }): Promise<ResultDto<TeamProgressDto, GetTeamProgressRefusalDto>> {
    const loaded = await loadGame(this.huntRepo, this.gameRepo, this.playEventRepo, this.clockRepo, input.gameId);
    if (!loaded) return refuse("gameNotFound");
    const { hunt, game, events, now } = loaded;
    const team = game.teams.find(({ id }) => id === input.teamId);
    if (!team) return refuse("teamNotFound");
    return succeed(calculateTeamProgress(hunt, game, team, events, now));
  }
}
