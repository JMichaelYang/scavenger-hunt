import type { GetTeamProgressRefusalDto } from "../dto/refusal-dto";
import { refuse, succeed } from "../dto/result-dto";
import type { ResultDto } from "../dto/result-dto";
import type { TeamProgressDto } from "../dto/team-progress-dto";
import { loadGame } from "./util/load-game";
import type { GameRepos } from "./util/load-game";
import { calculateTeamProgress } from "./util/team-progress";

export class GetTeamProgressUseCase {
  private readonly repos: GameRepos;

  constructor(repos: GameRepos) {
    this.repos = repos;
  }

  async execute(input: {
    gameId: string;
    teamId: string;
  }): Promise<ResultDto<TeamProgressDto, GetTeamProgressRefusalDto>> {
    const loaded = await loadGame(this.repos, input.gameId);
    if (!loaded) return refuse("gameNotFound");
    const { hunt, game, events, now } = loaded;
    const team = game.teams.find(({ id }) => id === input.teamId);
    if (!team) return refuse("teamNotFound");
    return succeed(calculateTeamProgress(hunt, game, team, events, now));
  }
}
