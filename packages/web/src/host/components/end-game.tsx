import { useState } from "react";
import { Button } from "../../components/button";
import { Sheet } from "../../components/sheet";
import { useAction } from "../state/use-action";
import type { HostGame } from "../state/use-host-game";

export function EndGame({ changeEnd }: { changeEnd: HostGame["changeEnd"] }) {
  const [asking, setAsking] = useState(false);
  const { busy, problem, run } = useAction();

  async function end() {
    if (await run(() => changeEnd())) setAsking(false);
  }

  return (
    <>
      <Button quiet onClick={() => setAsking(true)}>
        End the game now
      </Button>
      {asking && (
        <Sheet
          title="End the game now?"
          text="Every phone goes to the final scores. You can add time again if this was a mistake."
          problem={problem}
          onClose={() => setAsking(false)}
        >
          <Button danger disabled={busy} onClick={end}>
            End for everyone
          </Button>
          <Button onClick={() => setAsking(false)}>Keep playing</Button>
        </Sheet>
      )}
    </>
  );
}
