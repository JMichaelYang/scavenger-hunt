import type { DrawTeamsRefusalDto } from "../dto/refusal-dto";
import { refuse, succeed } from "../dto/result-dto";
import type { ResultDto } from "../dto/result-dto";

export class DrawTeamsUseCase {
  private readonly random: () => number;

  constructor(random: () => number) {
    this.random = random;
  }

  execute<T>(input: { players: T[]; teamCount: number }): ResultDto<T[][], DrawTeamsRefusalDto> {
    const { players, teamCount } = input;
    if (!Number.isInteger(teamCount) || teamCount < 1 || teamCount > players.length) return refuse("invalidTeamCount");

    const teams: T[][] = Array.from({ length: teamCount }, () => []);
    shuffle(this.random, players).forEach((player, index) => teams[index % teamCount]?.push(player));
    return succeed(teams);
  }
}

function shuffle<T>(random: () => number, items: T[]): T[] {
  const remaining = [...items];
  const shuffled: T[] = [];
  while (remaining.length > 0) {
    shuffled.push(...remaining.splice(Math.floor(random() * remaining.length), 1));
  }
  return shuffled;
}
