import { isOver } from "../../domain/entity/game";
import type { GetStandingsRefusalDto } from "../dto/refusal-dto";
import { refuse, succeed } from "../dto/result-dto";
import type { ResultDto } from "../dto/result-dto";
import type { StandingDto } from "../dto/standing-dto";
import type { ClockRepo } from "../repo/clock-repo";
import type { GameRepo } from "../repo/game-repo";
import type { HuntRepo } from "../repo/hunt-repo";
import type { PlayEventRepo } from "../repo/play-event-repo";
import { loadGame } from "./util/load-game";
import { calculateTeamProgress } from "./util/team-progress";

export class GetStandingsUseCase {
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

  async execute(input: { gameId: string }): Promise<ResultDto<StandingDto[], GetStandingsRefusalDto>> {
    const loaded = await loadGame(this.huntRepo, this.gameRepo, this.playEventRepo, this.clockRepo, input.gameId);
    if (!loaded) return refuse("gameNotFound");
    const { hunt, game, events, now } = loaded;
    if (!isOver(hunt, game, now)) return refuse("gameNotOver");

    const scores = game.teams.map((team) => ({
      teamId: team.id,
      teamName: team.name,
      score: calculateTeamProgress(hunt, game, team, events, now).score,
    }));
    return succeed(
      scores
        .map((entry) => ({ ...entry, place: 1 + scores.filter(({ score }) => score > entry.score).length }))
        .sort((a, b) => a.place - b.place),
    );
  }
}
