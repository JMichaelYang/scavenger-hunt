import { useState } from "react";
import { Button } from "../../components/button";
import { Sheet } from "../../components/sheet";
import { useNow } from "../../state/use-clock";
import { useAction } from "../state/use-action";
import type { HostGame } from "../state/use-host-game";
import { formatMoment } from "./format-moment";

type StartNowSheetProps = {
  teamCount: number;
  durationMs: number | undefined;
  startGame: HostGame["startGame"];
  onClose: () => void;
};

export function StartNowSheet({ teamCount, durationMs, startGame, onClose }: StartNowSheetProps) {
  const now = useNow();
  const [started, setStarted] = useState(false);
  const { busy, problem, run } = useAction();

  const teams = teamCount === 1 ? "1 team" : teamCount === 2 ? "both teams" : `all ${teamCount} teams`;
  const ending = durationMs === undefined ? "" : ` It ends ${formatMoment(now + durationMs, now)}.`;

  async function start() {
    setStarted(await run(() => startGame()));
  }

  return (
    <Sheet
      title="Start the game?"
      text={`The clock starts for ${teams}.${ending}`}
      problem={problem}
      onClose={onClose}
    >
      <Button primary disabled={busy || started} onClick={start}>
        Start for everyone
      </Button>
      <Button onClick={onClose}>Not yet</Button>
    </Sheet>
  );
}
