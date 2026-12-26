import type { StandingDto } from "@scavenger-hunt/sdk";

const PLACES = ["first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth", "tenth"];

export function describePlace(standings: StandingDto[], teamId: string): string | undefined {
  const team = standings.find((standing) => standing.teamId === teamId);
  if (!team) return undefined;
  const place = PLACES[team.place - 1] ?? `number ${team.place}`;
  const tied = standings.filter((standing) => standing.place === team.place).length > 1;
  return `${team.teamName} ${tied ? "tied for" : "finished"} ${place}.`;
}
