import { toGameOverviewDto, toTeamOverviewDto } from "../dto/game-overview-dto";
import type { GameOverviewDto } from "../dto/game-overview-dto";
import type { GetGameOverviewRefusalDto } from "../dto/refusal-dto";
import { refuse, succeed } from "../dto/result-dto";
import type { ResultDto } from "../dto/result-dto";
import type { ClockRepo } from "../repo/clock-repo";
import type { GameRepo } from "../repo/game-repo";
import type { HuntRepo } from "../repo/hunt-repo";
import type { PlayEventRepo } from "../repo/play-event-repo";
import { loadGame } from "./util/load-game";
import { buildTeamFeed } from "./util/team-feed";
import { calculateTeamProgress } from "./util/team-progress";

export class GetGameOverviewUseCase {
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

  async execute(input: { gameId: string }): Promise<ResultDto<GameOverviewDto, GetGameOverviewRefusalDto>> {
    const loaded = await loadGame(this.huntRepo, this.gameRepo, this.playEventRepo, this.clockRepo, input.gameId);
    if (!loaded) return refuse("gameNotFound");
    const { hunt, game, events, now } = loaded;
    const teams = game.teams.map((team) => {
      const progress = calculateTeamProgress(hunt, game, team, events, now);
      return toTeamOverviewDto(team, progress, buildTeamFeed(hunt, game, team, events, progress.openQuests, now));
    });
    return succeed(toGameOverviewDto(hunt, game, teams));
  }
}
