import type { GameOverviewDto } from "@scavenger-hunt/sdk";
import { useCallback, useMemo, useRef, useState } from "react";
import { describeFailure } from "../../state/messages";
import { useStage } from "../../state/use-clock";
import type { Problem } from "../../state/use-game";
import { useRefresh } from "../../state/use-refresh";
import * as api from "../api/game";
import { isKeyRefused } from "../api/host-client";
import { HOST_REFUSALS } from "./host-messages";

export type HostGame = ReturnType<typeof useHostGame>;

export function useHostGame(hostKey: string, forgetKey: () => void, gameId: string) {
  const [overview, setOverview] = useState<GameOverviewDto>();
  const [problem, setProblem] = useState<Problem>();
  const lastStarted = useRef(0);
  const lastLoaded = useRef(0);
  const stage = useStage(overview);

  const refresh = useCallback(async () => {
    const current = ++lastStarted.current;
    try {
      const result = await api.getOverview(hostKey, gameId);
      if (current < lastLoaded.current) return;
      lastLoaded.current = current;
      if (!result.ok) return setProblem({ message: HOST_REFUSALS[result.reason], canRetry: false });
      setOverview(result.value);
      setProblem(undefined);
    } catch (error) {
      if (isKeyRefused(error)) return forgetKey();
      if (current > lastLoaded.current) setProblem({ message: describeFailure(error), canRetry: true });
    }
  }, [hostKey, forgetKey, gameId]);

  useRefresh(refresh);

  const actions = useMemo(() => {
    async function act<Result extends { ok: boolean }>(call: () => Promise<Result>, removesGame = false) {
      try {
        const result = await call();
        if (!result.ok || !removesGame) await refresh();
        return result;
      } catch (error) {
        void refresh();
        throw error;
      }
    }

    return {
      startGame: (startsAt?: number) => act(() => api.startGame(hostKey, gameId, startsAt)),
      changeEnd: (endsAt?: number) => act(() => api.changeEnd(hostKey, gameId, endsAt)),
      deleteGame: () => act(() => api.deleteGame(hostKey, gameId), true),
    };
  }, [hostKey, gameId, refresh]);

  return { overview, stage, problem, refresh, ...actions };
}
