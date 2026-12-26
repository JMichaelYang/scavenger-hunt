import { useState } from "react";
import type { Problem } from "../state/use-game";
import { Button } from "./button";

export function ProblemMessage({ problem, tryAgain }: { problem: Problem; tryAgain: () => Promise<void> }) {
  const [trying, setTrying] = useState(false);

  async function handleClick() {
    setTrying(true);
    await tryAgain();
    setTrying(false);
  }

  return (
    <>
      <p role="alert">{problem.message}</p>
      {problem.canRetry && (
        <Button disabled={trying} onClick={handleClick}>
          Try again
        </Button>
      )}
    </>
  );
}
