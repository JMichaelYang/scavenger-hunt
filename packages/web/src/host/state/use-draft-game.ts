import type { PlayerDto, QuestUnlockDto } from "@scavenger-hunt/sdk";
import { useEffect, useMemo, useState } from "react";

export type DraftTeam = { name: string; players: PlayerDto[]; unlocks: Record<string, QuestUnlockDto> };

export type CreateAttempt = { gameId: string; game: string };

export type DraftGame = {
  huntId?: string;
  name: string;
  players: PlayerDto[];
  teamCount: number;
  teams: DraftTeam[];
  attempts: CreateAttempt[];
};

const STORAGE_KEY = "draft-game";
const EMPTY: DraftGame = { name: "", players: [], teamCount: 2, teams: [], attempts: [] };

export type DraftGameState = ReturnType<typeof useDraftGame>;

export function useDraftGame() {
  const [saved, setSaved] = useState(read);

  useEffect(() => write(saved), [saved]);

  const actions = useMemo(
    () => ({
      chooseHunt: (huntId: string) =>
        setSaved((draft) => ({ ...draft, huntId, teams: draft.teams.map((team) => ({ ...team, unlocks: {} })) })),
      rename: (name: string) => setSaved((draft) => ({ ...draft, name })),
      addPlayer: (name: string) => {
        const player = { id: crypto.randomUUID(), name };
        setSaved((draft) => ({ ...draft, players: [...draft.players, player] }));
      },
      removePlayer: (id: string) =>
        setSaved((draft) => ({ ...draft, players: draft.players.filter((player) => player.id !== id) })),
      changeTeamCount: (teamCount: number) => setSaved((draft) => ({ ...draft, teamCount })),
      fillTeams: (drawn: PlayerDto[][]) =>
        setSaved((draft) => ({
          ...draft,
          teams: drawn.map((players, index) => ({
            name: draft.teams[index]?.name ?? `Team ${index + 1}`,
            unlocks: draft.teams[index]?.unlocks ?? {},
            players,
          })),
        })),
      renameTeam: (index: number, name: string) =>
        setSaved((draft) => ({
          ...draft,
          teams: draft.teams.map((team, position) => (position === index ? { ...team, name } : team)),
        })),
      movePlayer: (player: PlayerDto, toIndex: number) =>
        setSaved((draft) => ({
          ...draft,
          teams: draft.teams.map((team, position) => {
            const others = team.players.filter(({ id }) => id !== player.id);
            return { ...team, players: position === toIndex ? [...others, player] : others };
          }),
        })),
      setOverride: (index: number, questId: string, unlock: QuestUnlockDto) =>
        setSaved((draft) => changeUnlocks(draft, index, (unlocks) => ({ ...unlocks, [questId]: unlock }))),
      removeOverride: (index: number, questId: string) =>
        setSaved((draft) =>
          changeUnlocks(draft, index, (unlocks) =>
            Object.fromEntries(Object.entries(unlocks).filter(([id]) => id !== questId)),
          ),
        ),
      addAttempt: (attempt: CreateAttempt) =>
        setSaved((draft) => ({ ...draft, attempts: [...withoutAttempt(draft.attempts, attempt), attempt] })),
      removeAttempt: (attempt: CreateAttempt) =>
        setSaved((draft) => ({ ...draft, attempts: withoutAttempt(draft.attempts, attempt) })),
      clear: () => setSaved(EMPTY),
    }),
    [],
  );

  const teamCount = Math.max(1, Math.min(saved.teamCount, saved.players.length));
  return { draft: { ...saved, teamCount }, ...actions };
}

export function hasDrawnTeams({ players, teamCount, teams }: DraftGame): boolean {
  const drawnIds = new Set(teams.flatMap((team) => team.players.map(({ id }) => id)));
  return (
    players.length > 0 &&
    teams.length === teamCount &&
    drawnIds.size === players.length &&
    players.every(({ id }) => drawnIds.has(id))
  );
}

function changeUnlocks(
  draft: DraftGame,
  index: number,
  change: (unlocks: DraftTeam["unlocks"]) => DraftTeam["unlocks"],
): DraftGame {
  return {
    ...draft,
    teams: draft.teams.map((team, position) =>
      position === index ? { ...team, unlocks: change(team.unlocks) } : team,
    ),
  };
}

function withoutAttempt(attempts: CreateAttempt[], { gameId, game }: CreateAttempt): CreateAttempt[] {
  return attempts.filter((other) => other.gameId !== gameId || other.game !== game);
}

function read(): DraftGame {
  try {
    return { ...EMPTY, ...JSON.parse(sessionStorage.getItem(STORAGE_KEY) ?? "{}") };
  } catch {
    return EMPTY;
  }
}

function write(draft: DraftGame): void {
  try {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
  } catch (error) {
    console.warn("This phone can’t remember the new game", error);
  }
}
