import { useState } from "react";
import { Button } from "../../components/button";
import { Sheet } from "../../components/sheet";
import { TextField } from "../../components/text-field";
import { useNow } from "../../state/use-clock";
import { findNextTime, suggestTimeOfDay } from "../state/start-time";
import { useAction } from "../state/use-action";
import type { HostGame } from "../state/use-host-game";
import { formatDay } from "./format-moment";

type StartLaterSheetProps = {
  startsAt: number | undefined;
  startGame: HostGame["startGame"];
  onClose: () => void;
};

export function StartLaterSheet({ startsAt, startGame, onClose }: StartLaterSheetProps) {
  const now = useNow();
  const [timeOfDay, setTimeOfDay] = useState(() => suggestTimeOfDay(startsAt, now));
  const { busy, problem, run } = useAction();

  const chosen = findNextTime(timeOfDay, now);

  async function save() {
    if (chosen !== undefined && (await run(() => startGame(chosen)))) onClose();
  }

  return (
    <Sheet
      title={startsAt === undefined ? "Start later" : "Change start time"}
      text="Phones start by themselves at this time."
      problem={problem}
      onClose={onClose}
    >
      <TextField
        label="Start time"
        type="time"
        onPaper
        value={timeOfDay}
        note={chosen === undefined ? "Pick a time." : describeDay(chosen, now)}
        onChange={setTimeOfDay}
      />
      <Button primary disabled={busy || chosen === undefined} onClick={save}>
        Set start time
      </Button>
      <Button onClick={onClose}>Cancel</Button>
    </Sheet>
  );
}

function describeDay(at: number, now: number): string {
  const day = formatDay(at);
  return day === formatDay(now) ? `Today, ${day}` : `Tomorrow, ${day}`;
}
