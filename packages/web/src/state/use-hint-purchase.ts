import type { HintDto } from "@scavenger-hunt/sdk";
import { useState } from "react";
import { describeFailure, REFUSALS } from "./messages";
import type { Game } from "./use-game";

type Purchase = { hintId: string; requestId: string };

export function useHintPurchase(taskId: string, buyHint: Game["buyHint"]) {
  const [purchase, setPurchase] = useState<Purchase>();
  const [asking, setAsking] = useState(false);
  const [buying, setBuying] = useState(false);
  const [problem, setProblem] = useState<string>();
  const [bought, setBought] = useState<HintDto>();

  function ask(hintId: string) {
    if (purchase?.hintId !== hintId) setPurchase({ hintId, requestId: crypto.randomUUID() });
    setProblem(undefined);
    setAsking(true);
  }

  async function buy() {
    if (!purchase) return;
    setProblem(undefined);
    setBuying(true);
    try {
      const result = await buyHint({ ...purchase, questId: taskId });
      if (result.ok) setBought(result.value);
      if (result.ok || result.reason === "hintNotNext" || result.reason === "questAlreadyPassed") setAsking(false);
      else setProblem(REFUSALS[result.reason]);
    } catch (error) {
      setProblem(describeFailure(error));
    }
    setBuying(false);
  }

  return {
    askingFor: asking ? purchase?.hintId : undefined,
    buying,
    problem,
    bought,
    ask,
    buy,
    close: () => setAsking(false),
  };
}
