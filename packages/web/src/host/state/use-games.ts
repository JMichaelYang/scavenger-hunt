import type { GameSummaryDto } from "@scavenger-hunt/sdk";
import { useCallback, useRef, useState } from "react";
import { describeFailure } from "../../state/messages";
import type { Problem } from "../../state/use-game";
import { useRefresh } from "../../state/use-refresh";
import { listGames } from "../api/games";
import { isKeyRefused } from "../api/host-client";

export type GameList = ReturnType<typeof useGames>;

export function useGames(hostKey: string, forgetKey: () => void) {
  const [games, setGames] = useState<GameSummaryDto[]>();
  const [problem, setProblem] = useState<Problem>();
  const lastStarted = useRef(0);
  const lastLoaded = useRef(0);

  const refresh = useCallback(async () => {
    const current = ++lastStarted.current;
    try {
      const result = await listGames(hostKey);
      if (current < lastLoaded.current) return;
      lastLoaded.current = current;
      if (result.ok) setGames(result.value);
      setProblem(undefined);
    } catch (error) {
      if (isKeyRefused(error)) return forgetKey();
      if (current > lastLoaded.current) setProblem({ message: describeFailure(error), canRetry: true });
    }
  }, [hostKey, forgetKey]);

  useRefresh(refresh);

  const forgetGame = useCallback(
    (gameId: string) => {
      lastLoaded.current = ++lastStarted.current;
      setGames((current) => current?.filter(({ id }) => id !== gameId));
      void refresh();
    },
    [refresh],
  );

  return { games, problem, refresh, forgetGame };
}
