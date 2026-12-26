import { useState } from "react";
import { Button } from "../../components/button";
import { Sheet } from "../../components/sheet";
import { useAction } from "../state/use-action";
import type { HostGame } from "../state/use-host-game";

type DeleteGameProps = { deleteGame: HostGame["deleteGame"]; onDeleted: () => void };

export function DeleteGame(props: DeleteGameProps) {
  const [asking, setAsking] = useState(false);

  return (
    <>
      <Button quiet onClick={() => setAsking(true)}>
        Delete this game
      </Button>
      {asking && <DeleteSheet {...props} onClose={() => setAsking(false)} />}
    </>
  );
}

function DeleteSheet({ deleteGame, onDeleted, onClose }: DeleteGameProps & { onClose: () => void }) {
  const { busy, problem, run } = useAction();

  async function confirm() {
    if (await run(deleteGame)) onDeleted();
  }

  return (
    <Sheet
      title="Delete this game?"
      text="This removes the scores and every photo and video, for good."
      problem={problem}
      onClose={onClose}
    >
      <Button danger disabled={busy} onClick={confirm}>
        Delete everything
      </Button>
      <Button onClick={onClose}>Keep it</Button>
    </Sheet>
  );
}
