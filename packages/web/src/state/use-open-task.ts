import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";

type HistoryEntry = { taskId?: string; listScroll?: number };

export function useOpenTask() {
  const [taskId, setTaskId] = useState(() => readEntry().taskId);
  const closing = useRef(false);

  useEffect(() => {
    function showEntry() {
      closing.current = false;
      const entry = readEntry();
      flushSync(() => setTaskId(entry.taskId));
      window.scrollTo(0, entry.listScroll ?? 0);
    }

    history.scrollRestoration = "manual";
    window.addEventListener("popstate", showEntry);
    return () => window.removeEventListener("popstate", showEntry);
  }, []);

  const openTask = useCallback((id: string) => {
    history.replaceState({ listScroll: window.scrollY } satisfies HistoryEntry, "");
    history.pushState({ taskId: id } satisfies HistoryEntry, "");
    flushSync(() => setTaskId(id));
    window.scrollTo(0, 0);
  }, []);

  const closeTask = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    history.back();
  }, []);

  return { taskId, openTask, closeTask };
}

function readEntry(): HistoryEntry {
  return (history.state as HistoryEntry | null) ?? {};
}
