import { findGameProblems } from "../../domain/entity/game";
import type { Game } from "../../domain/entity/game";
import { findHuntProblems } from "../../domain/entity/hunt";
import type { CreateGameRefusalDto } from "../dto/refusal-dto";
import { refuse, succeed } from "../dto/result-dto";
import type { ResultDto } from "../dto/result-dto";
import { fromTeamSetupDto } from "../dto/team-setup-dto";
import type { TeamSetupDto } from "../dto/team-setup-dto";
import type { GameRepo } from "../repo/game-repo";
import type { HuntRepo } from "../repo/hunt-repo";

export class CreateGameUseCase {
  private readonly huntRepo: HuntRepo;
  private readonly gameRepo: GameRepo;

  constructor(huntRepo: HuntRepo, gameRepo: GameRepo) {
    this.huntRepo = huntRepo;
    this.gameRepo = gameRepo;
  }

  async execute(input: {
    gameId: string;
    huntId: string;
    teams: TeamSetupDto[];
  }): Promise<ResultDto<undefined, CreateGameRefusalDto>> {
    const hunt = await this.huntRepo.get(input.huntId);
    if (!hunt) return refuse("huntNotFound");
    if (await this.gameRepo.get(input.gameId)) return refuse("gameAlreadyExists");

    const game: Game = { id: input.gameId, huntId: hunt.id, teams: input.teams.map(fromTeamSetupDto) };
    if (findHuntProblems(hunt).length > 0) return refuse("invalidHunt");
    if (findGameProblems(hunt, game).length > 0) return refuse("invalidTeams");

    await this.gameRepo.save(game);
    return succeed(undefined);
  }
}
