export function toTeamLink(gameId: string, teamId: string): string {
  return `${location.origin}/play/${encodeURIComponent(gameId)}/${encodeURIComponent(teamId)}`;
}
