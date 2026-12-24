import type { PlayerClient, ResultDto } from "../../../src/index";

export function getValue<T>(result: ResultDto<T, string>): T {
  if (!result.ok) throw new Error(`Refused: ${result.reason}`);
  return result.value;
}

export async function getOpenQuestIds(player: PlayerClient): Promise<string[]> {
  return getValue(await player.getProgress()).openQuests.map(({ id }) => id);
}
