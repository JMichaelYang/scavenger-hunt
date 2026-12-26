import { useEffect, useLayoutEffect, useState, useSyncExternalStore } from "react";
import { createUploads } from "./uploads";
import type { Game } from "./use-game";

export type Uploads = ReturnType<typeof useUploads>;

export function useUploads({ player, progress, stage, startUpload, submitAnswer }: Game) {
  const [store] = useState(createUploads);
  const batches = useSyncExternalStore(store.subscribe, store.getBatches);
  const over = stage === "over";
  const unsent = !over && batches.some(({ status }) => status !== "sent");

  useLayoutEffect(() => {
    if (progress) store.confirm(progress.submissions);
  }, [store, batches, progress]);

  useEffect(() => {
    if (over) store.stop();
  }, [store, over]);

  useEffect(() => {
    if (!unsent) return;
    const warn = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [unsent]);

  function add(taskId: string, files: File[]) {
    if (player) store.add(taskId, files, { playerId: player.id, startUpload, submitAnswer });
  }

  const { retryFile, retryAnswer, leaveOut, discardFailed } = store;
  return { batches, add, retryFile, retryAnswer, leaveOut, discardFailed };
}
