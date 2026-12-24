import type { GetTeamRefusalDto } from "../dto/refusal-dto";
import { refuse, succeed } from "../dto/result-dto";
import type { ResultDto } from "../dto/result-dto";
import { toTeamDetailsDto } from "../dto/team-details-dto";
import type { TeamDetailsDto } from "../dto/team-details-dto";
import type { GameRepo } from "../repo/game-repo";
import type { HuntRepo } from "../repo/hunt-repo";
import { loadHunt } from "./util/load-game";

export class GetTeamUseCase {
  private readonly huntRepo: HuntRepo;
  private readonly gameRepo: GameRepo;

  constructor(huntRepo: HuntRepo, gameRepo: GameRepo) {
    this.huntRepo = huntRepo;
    this.gameRepo = gameRepo;
  }

  async execute(input: { gameId: string; teamId: string }): Promise<ResultDto<TeamDetailsDto, GetTeamRefusalDto>> {
    const game = await this.gameRepo.get(input.gameId);
    if (!game) return refuse("gameNotFound");
    const team = game.teams.find(({ id }) => id === input.teamId);
    if (!team) return refuse("teamNotFound");

    const hunt = await loadHunt(this.huntRepo, game);
    return succeed(toTeamDetailsDto(hunt, game, team));
  }
}
