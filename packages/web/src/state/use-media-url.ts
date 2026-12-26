import { useEffect, useRef, useState } from "react";
import type { MediaIds } from "../api/player";
import { createTurns } from "./take-turn";

const NEAR_SCREEN = "400px 0px";
const RETRY_MS = 5000;
const MAX_AT_ONCE = 4;

const takeTurn = createTurns(MAX_AT_ONCE);

export type GetMediaUrl = (media: MediaIds) => Promise<{ ok: true; value: { url: string } } | { ok: false }>;

type MediaFile = { url?: string; failedOnce: boolean; broken: boolean };

export function useMediaUrl(getMediaUrl: GetMediaUrl, ownerTeamId: string, mediaId: string) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [file, setFile] = useState<MediaFile>({ failedOnce: false, broken: false });
  const { url, broken } = file;
  const needed = near && url === undefined && !broken;

  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver((entries) => setNear(entries.at(-1)?.isIntersecting ?? false), {
      rootMargin: NEAR_SCREEN,
    });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!needed) return;
    const controller = new AbortController();
    const { signal } = controller;
    let retry: ReturnType<typeof setTimeout>;

    async function ask() {
      try {
        const result = await takeTurn(() => getMediaUrl({ ownerTeamId, mediaId }), signal);
        if (!result || signal.aborted) return;
        setFile((current) =>
          result.ok ? { ...current, url: result.value.url } : { ...current, broken: true },
        );
      } catch (error) {
        console.warn("Couldn’t get a file’s address", error);
        if (!signal.aborted) retry = setTimeout(ask, RETRY_MS);
      }
    }

    void ask();
    return () => {
      controller.abort();
      clearTimeout(retry);
    };
  }, [needed, getMediaUrl, ownerTeamId, mediaId]);

  function handleFileError() {
    setFile((current) => {
      if (current.url !== url) return current;
      return { failedOnce: true, broken: current.failedOnce };
    });
  }

  return { ref, url, broken, handleFileError };
}
