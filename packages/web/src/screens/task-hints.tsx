import type { OpenQuestDto } from "@scavenger-hunt/sdk";
import { useEffect } from "react";
import { Button } from "../components/button";
import { HintForSale, OpenHint, TimedHint } from "../components/hint";
import { HintSheet } from "../components/hint-sheet";
import { useSecondsLeft } from "../state/use-clock";
import type { Game } from "../state/use-game";
import { useHintPurchase } from "../state/use-hint-purchase";
import { TaskSection } from "./task-section";

type TaskHintsProps = { task: OpenQuestDto; done: boolean; score: number } & Pick<Game, "buyHint" | "refresh">;

export function TaskHints({ task, done, score, buyHint, refresh }: TaskHintsProps) {
  const { askingFor, buying, problem, bought, ask, buy, close } = useHintPurchase(task.id, buyHint);

  const isNew = bought && !task.openHints.some(({ id }) => id === bought.id);
  const openHints = isNew ? [...task.openHints, bought] : task.openHints;
  const nextHint = done || task.nextHint?.id === bought?.id ? undefined : task.nextHint;
  if (openHints.length === 0 && !nextHint) return null;

  return (
    <TaskSection title="Hints">
      {openHints.map(({ id, text, images }) => (
        <OpenHint key={id} text={text} images={images} />
      ))}
      {nextHint?.type === "timed" && <NextTimedHint key={nextHint.id} opensAt={nextHint.opensAt} refresh={refresh} />}
      {nextHint?.type === "forPoints" && <HintForSale cost={nextHint.cost} onClick={() => ask(nextHint.id)} />}
      {nextHint?.type === "forPoints" && askingFor === nextHint.id && (
        <HintSheet
          cost={nextHint.cost}
          points={score}
          buying={buying}
          problem={problem}
          onBuy={buy}
          onClose={close}
        />
      )}
    </TaskSection>
  );
}

function NextTimedHint({ opensAt, refresh }: { opensAt: number; refresh: () => Promise<void> }) {
  const secondsLeft = useSecondsLeft(opensAt);
  const ready = secondsLeft === 0;

  useEffect(() => {
    if (ready) void refresh();
  }, [ready, refresh]);

  return ready ? <Button onClick={refresh}>Show the next hint</Button> : <TimedHint secondsLeft={secondsLeft} />;
}
