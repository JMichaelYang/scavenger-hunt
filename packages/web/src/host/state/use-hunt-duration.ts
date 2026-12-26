import { useEffect, useState } from "react";
import { listHunts } from "../api/hunts";

export function useHuntDuration(hostKey: string, huntId: string): number | undefined {
  const [durationMs, setDurationMs] = useState<number>();

  useEffect(() => {
    let current = true;
    listHunts(hostKey).then(
      (result) => {
        if (current && result.ok) setDurationMs(result.value.find(({ id }) => id === huntId)?.durationMs);
      },
      (error: unknown) => console.warn("Couldn’t load how long the hunt is", error),
    );
    return () => {
      current = false;
    };
  }, [hostKey, huntId]);

  return durationMs;
}
