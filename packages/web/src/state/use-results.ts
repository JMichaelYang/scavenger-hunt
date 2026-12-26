import type { StandingDto, TeamGalleryDto } from "@scavenger-hunt/sdk";
import { useCallback, useEffect, useRef, useState } from "react";
import { describeFailure, REFUSALS } from "./messages";
import type { Game, Problem } from "./use-game";

const EARLY_RETRY_MS = 1000;

export interface Results {
  standings: StandingDto[];
  gallery: TeamGalleryDto[];
}

export function useResults({ team, refresh, getStandings, getGallery }: Game) {
  const [results, setResults] = useState<Results>();
  const [problem, setProblem] = useState<Problem>();
  const lastStarted = useRef(0);
  const lastLoaded = useRef(0);
  const earlyRetry = useRef<ReturnType<typeof setTimeout>>(undefined);

  const load = useCallback(async () => {
    const current = ++lastStarted.current;
    try {
      const [standings, gallery] = await Promise.all([getStandings(), getGallery()]);
      if (current < lastLoaded.current) return;
      lastLoaded.current = current;

      if (standings.ok && gallery.ok) {
        setResults({ standings: standings.value, gallery: gallery.value });
        return setProblem(undefined);
      }
      const reasons = [standings, gallery].flatMap((result) => (result.ok ? [] : [result.reason]));
      const refusal = reasons.find((reason) => reason !== "gameNotOver");
      if (refusal) return setProblem({ message: REFUSALS[refusal], canRetry: false });
      clearTimeout(earlyRetry.current);
      earlyRetry.current = setTimeout(refresh, EARLY_RETRY_MS);
    } catch (error) {
      if (current > lastLoaded.current) setProblem({ message: describeFailure(error), canRetry: true });
    }
  }, [refresh, getStandings, getGallery]);

  useEffect(() => {
    void load();
  }, [load, team]);

  useEffect(() => () => clearTimeout(earlyRetry.current), []);

  return { results, problem, load };
}
