import { useEffect } from "react";

const REFRESH_EVERY_MS = 15_000;

export function useRefresh(refresh: () => Promise<void>): void {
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
}
