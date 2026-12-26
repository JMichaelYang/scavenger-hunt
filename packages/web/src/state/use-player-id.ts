import { useCallback, useState } from "react";

export function usePlayerId(gameId: string, teamId: string) {
  const key = `player:${gameId}/${teamId}`;
  const [playerId, setPlayerId] = useState(() => read(key));

  const choosePlayer = useCallback(
    (id: string | undefined) => {
      setPlayerId(id);
      write(key, id);
    },
    [key],
  );

  return [playerId, choosePlayer] as const;
}

function read(key: string): string | undefined {
  try {
    return localStorage.getItem(key) ?? undefined;
  } catch {
    return undefined;
  }
}

function write(key: string, id: string | undefined): void {
  try {
    if (id === undefined) localStorage.removeItem(key);
    else localStorage.setItem(key, id);
  } catch (error) {
    console.warn("This phone can’t remember the player", error);
  }
}
