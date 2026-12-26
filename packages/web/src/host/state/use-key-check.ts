import { useCallback, useEffect, useState } from "react";
import { describeFailure } from "../../state/messages";
import type { Problem } from "../../state/use-game";
import { createHostClient, isKeyRefused } from "../api/host-client";

export function useKeyCheck(hostKey: string, forgetKey: () => void) {
  const [accepted, setAccepted] = useState(false);
  const [problem, setProblem] = useState<Problem>();

  const check = useCallback(async () => {
    try {
      await createHostClient(hostKey).games.$get();
      setAccepted(true);
    } catch (error) {
      if (isKeyRefused(error)) forgetKey();
      else setProblem({ message: describeFailure(error), canRetry: true });
    }
  }, [hostKey, forgetKey]);

  useEffect(() => {
    void check();
  }, [check]);

  return { accepted, problem, check };
}
