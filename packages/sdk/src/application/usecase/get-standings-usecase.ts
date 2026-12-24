import { isOver } from "../../domain/entity/game";
import type { GetStandingsRefusalDto } from "../dto/refusal-dto";
import { refuse, succeed } from "../dto/result-dto";
import type { ResultDto } from "../dto/result-dto";
import type { StandingDto } from "../dto/standing-dto";
import { loadGame } from "./util/load-game";
import type { GameRepos } from "./util/load-game";
import { calculateTeamProgress } from "./util/team-progress";

export class GetStandingsUseCase {
  private readonly repos: GameRepos;

  constructor(repos: GameRepos) {
    this.repos = repos;
  }

  async execute(input: { gameId: string }): Promise<ResultDto<StandingDto[], GetStandingsRefusalDto>> {
    const loaded = await loadGame(this.repos, input.gameId);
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
