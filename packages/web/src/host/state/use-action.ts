import { useState } from "react";
import { describeFailure } from "../../state/messages";
import { HOST_REFUSALS } from "./host-messages";
import type { HostRefusal } from "./host-messages";

type ActionResult = { ok: true } | { ok: false; reason: HostRefusal };

export function useAction() {
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string>();

  async function run(call: () => Promise<ActionResult>): Promise<boolean> {
    setProblem(undefined);
    setBusy(true);
    try {
      const result = await call();
      if (!result.ok) setProblem(HOST_REFUSALS[result.reason]);
      return result.ok;
    } catch (error) {
      setProblem(describeFailure(error));
      return false;
    } finally {
      setBusy(false);
    }
  }

  return { busy, problem, run };
}
