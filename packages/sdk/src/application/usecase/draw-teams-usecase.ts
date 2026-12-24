import type { DrawTeamsRefusalDto } from "../dto/refusal-dto";
import { refuse, succeed } from "./util/result";
import type { Result } from "./util/result";

export function drawTeamsUseCase<T>(
  random: () => number,
  input: { players: T[]; teamCount: number },
): Result<T[][], DrawTeamsRefusalDto> {
  const { players, teamCount } = input;
  if (!Number.isInteger(teamCount) || teamCount < 1 || teamCount > players.length) return refuse("invalidTeamCount");

  const teams: T[][] = Array.from({ length: teamCount }, () => []);
  shuffle(random, players).forEach((player, index) => teams[index % teamCount]?.push(player));
  return succeed(teams);
}

function shuffle<T>(random: () => number, items: T[]): T[] {
  const remaining = [...items];
  const shuffled: T[] = [];
  while (remaining.length > 0) {
    shuffled.push(...remaining.splice(Math.floor(random() * remaining.length), 1));
  }
  return shuffled;
}
