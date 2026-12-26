import { useState } from "react";
import { Button } from "./components/button";
import { Notice } from "./components/notice";
import { useGame } from "./state/use-game";
import type { Problem } from "./state/use-game";
import { useHuntTheme } from "./theme/use-theme";

export function TeamScreen({ gameId, teamId }: { gameId: string; teamId: string }) {
  const { team, problem, refresh } = useGame(gameId, teamId);
  const themeReady = useHuntTheme(team?.huntId);
  const ready = team && themeReady;

  return (
    <Notice>
      {problem && <ProblemMessage problem={problem} tryAgain={refresh} />}
      {ready && <h1>{team.name}</h1>}
      {!ready && !problem && <p role="status">Loading…</p>}
    </Notice>
  );
}

function ProblemMessage({ problem, tryAgain }: { problem: Problem; tryAgain: () => Promise<void> }) {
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
