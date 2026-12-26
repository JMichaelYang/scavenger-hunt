import type { TeamDetailsDto, TeamProgressDto } from "@scavenger-hunt/sdk";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { getTeam } from "../api/get-team";
import * as api from "../api/player";
import type { AnswerInput, HintInput, MediaIds, PlayerIds, UploadInput } from "../api/player";
import { describeFailure, REFUSALS } from "./messages";
import { useStage } from "./use-clock";
import { usePlayerId } from "./use-player-id";

const REFRESH_EVERY_MS = 15_000;

export interface Problem {
  message: string;
  canRetry: boolean;
}

export type Game = ReturnType<typeof useGame>;

export function useGame(gameId: string, teamId: string) {
  const [playerId, choosePlayer] = usePlayerId(gameId, teamId);
  const [team, setTeam] = useState<TeamDetailsDto>();
  const [progress, setProgress] = useState<TeamProgressDto>();
  const [problem, setProblem] = useState<Problem>();
  const lastStarted = useRef(0);
  const lastLoaded = useRef(0);
  const stage = useStage(team);

  const refresh = useCallback(async () => {
    const current = ++lastStarted.current;
    try {
      const [teamResult, progressResult] = await Promise.all([
        getTeam(gameId, teamId),
        playerId === undefined ? undefined : api.getProgress({ gameId, teamId, playerId }),
      ]);
      if (current < lastLoaded.current) return;
      lastLoaded.current = current;

      if (!teamResult.ok) return setProblem({ message: REFUSALS[teamResult.reason], canRetry: false });
      if (progressResult?.ok === false) {
        return setProblem({ message: REFUSALS[progressResult.reason], canRetry: false });
      }
      setTeam(teamResult.value);
      setProgress(progressResult?.value);
      setProblem(undefined);
      const onTeam = teamResult.value.players.some(({ id }) => id === playerId);
      if (playerId !== undefined && !onTeam) choosePlayer(undefined);
    } catch (error) {
      if (current > lastLoaded.current) setProblem({ message: describeFailure(error), canRetry: true });
    }
  }, [gameId, teamId, playerId, choosePlayer]);

  useEffect(() => {
    function refreshIfVisible() {
      if (document.visibilityState === "visible") void refresh();
    }

    refreshIfVisible();
    const timer = setInterval(refreshIfVisible, REFRESH_EVERY_MS);
    document.addEventListener("visibilitychange", refreshIfVisible);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", refreshIfVisible);
    };
  }, [refresh]);

  const calls = useMemo(() => {
    async function asPlayer<T>(call: (ids: PlayerIds) => Promise<T>) {
      if (playerId === undefined) return { ok: false as const, reason: "playerNotFound" as const };
      return call({ gameId, teamId, playerId });
    }

    async function act<T>(call: (ids: PlayerIds) => Promise<T>) {
      try {
        return await asPlayer(call);
      } finally {
        void refresh();
      }
    }

    return {
      submitAnswer: (input: AnswerInput) => act((ids) => api.submitAnswer(ids, input)),
      buyHint: (input: HintInput) => act((ids) => api.buyHint(ids, input)),
      startUpload: (input: UploadInput) => asPlayer((ids) => api.startUpload(ids, input)),
      getStandings: () => asPlayer(api.getStandings),
      getGallery: () => asPlayer(api.getGallery),
      getMediaUrl: (media: MediaIds) => asPlayer((ids) => api.getMediaUrl({ ...ids, ...media })),
    };
  }, [gameId, teamId, playerId, refresh]);

  const player = team?.players.find(({ id }) => id === playerId);
  return { team, progress, stage, player, choosePlayer, problem, refresh, ...calls };
}
