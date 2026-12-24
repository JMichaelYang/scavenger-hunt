import { findGameProblems } from "../../domain/entity/game";
import type { Game } from "../../domain/entity/game";
import { findHuntProblems } from "../../domain/entity/hunt";
import type { CreateGameRefusalDto, InvalidSetupDto } from "../dto/refusal-dto";
import { fromTeamSetupDto } from "../dto/team-setup-dto";
import type { TeamSetupDto } from "../dto/team-setup-dto";
import type { GameRepo } from "../repo/game-repo";
import type { HuntRepo } from "../repo/hunt-repo";
import { refuse, succeed } from "./util/result";
import type { Result } from "./util/result";

export type CreateGameResult = Result<undefined, CreateGameRefusalDto> | InvalidSetupDto;

export async function createGameUseCase(
  repos: { hunts: HuntRepo; games: GameRepo },
  input: { gameId: string; huntId: string; teams: TeamSetupDto[] },
): Promise<CreateGameResult> {
  const hunt = await repos.hunts.get(input.huntId);
  if (!hunt) return refuse("huntNotFound");
  if (await repos.games.get(input.gameId)) return refuse("gameAlreadyExists");

  const game: Game = { id: input.gameId, huntId: hunt.id, teams: input.teams.map(fromTeamSetupDto) };
  const huntProblems = findHuntProblems(hunt);
  const problems = huntProblems.length > 0 ? huntProblems : findGameProblems(hunt, game);
  if (problems.length > 0) return { ok: false, reason: "invalidSetup", problems };

  await repos.games.save(game);
  return succeed(undefined);
}
