import type { HuntSummaryDto } from "@scavenger-hunt/sdk";
import { useCallback, useEffect, useState } from "react";
import { describeFailure } from "../../state/messages";
import type { Problem } from "../../state/use-game";
import { isKeyRefused } from "../api/host-client";
import { listHunts } from "../api/hunts";

export type HuntList = ReturnType<typeof useHunts>;

export function useHunts(hostKey: string, forgetKey: () => void) {
  const [hunts, setHunts] = useState<HuntSummaryDto[]>();
  const [problem, setProblem] = useState<Problem>();

  const load = useCallback(async () => {
    try {
      const result = await listHunts(hostKey);
      if (result.ok) setHunts(result.value);
      setProblem(undefined);
    } catch (error) {
      if (isKeyRefused(error)) return forgetKey();
      setProblem({ message: describeFailure(error), canRetry: true });
    }
  }, [hostKey, forgetKey]);

  useEffect(() => void load(), [load]);

  return { hunts, problem, load };
}
