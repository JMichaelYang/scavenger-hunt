import { useState } from "react";
import { Button } from "../../components/button";
import { Sheet } from "../../components/sheet";
import { useAction } from "../state/use-action";
import type { HostGame } from "../state/use-host-game";

type EndGameProps = { changeEnd: HostGame["changeEnd"] };

export function EndGame({ changeEnd }: EndGameProps) {
  const [asking, setAsking] = useState(false);

  return (
    <>
      <Button quiet onClick={() => setAsking(true)}>
        End the game now
      </Button>
      {asking && <EndSheet changeEnd={changeEnd} onClose={() => setAsking(false)} />}
    </>
  );
}

function EndSheet({ changeEnd, onClose }: EndGameProps & { onClose: () => void }) {
  const { busy, problem, run } = useAction();

  async function confirm() {
    if (await run(() => changeEnd())) onClose();
  }

  return (
    <Sheet
      title="End the game now?"
      text="Every phone goes to the final scores. You can add time again if this was a mistake."
      problem={problem}
      onClose={onClose}
    >
      <Button danger disabled={busy} onClick={confirm}>
        End for everyone
      </Button>
      <Button onClick={onClose}>Keep playing</Button>
    </Sheet>
  );
}
