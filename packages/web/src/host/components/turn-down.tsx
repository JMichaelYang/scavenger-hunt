import { useState } from "react";
import { Button } from "../../components/button";
import { Sheet } from "../../components/sheet";
import { useAction } from "../state/use-action";
import type { HostGame } from "../state/use-host-game";

type TurnDownProps = {
  submissionId: string;
  cost: string;
  setSubmissionStatus: HostGame["setSubmissionStatus"];
};

export function TurnDown(props: TurnDownProps) {
  const [asking, setAsking] = useState(false);

  return (
    <>
      <Button onClick={() => setAsking(true)}>Turn down</Button>
      {asking && <TurnDownSheet {...props} onClose={() => setAsking(false)} />}
    </>
  );
}

function TurnDownSheet({ submissionId, cost, setSubmissionStatus, onClose }: TurnDownProps & { onClose: () => void }) {
  const { busy, problem, run } = useAction();

  async function confirm() {
    if (await run(() => setSubmissionStatus({ submissionId, status: "disqualified" }))) onClose();
  }

  return (
    <Sheet title="Turn this down?" text={cost} problem={problem} onClose={onClose}>
      <Button danger disabled={busy} onClick={confirm}>
        Turn it down
      </Button>
      <Button onClick={onClose}>Leave it</Button>
    </Sheet>
  );
}
