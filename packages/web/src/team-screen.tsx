import { useEffect, useState } from "react";
import { getTeam } from "./api/get-team";
import { Button } from "./components/button";
import { Notice } from "./components/notice";
import { useHuntTheme } from "./theme/use-theme";

type TeamResult = Awaited<ReturnType<typeof getTeam>>;

const REFUSALS = {
  gameNotFound: "We can’t find this game. Check the link with your host.",
  teamNotFound: "We can’t find this team. Check the link with your host.",
};

export function TeamScreen({ gameId, teamId }: { gameId: string; teamId: string }) {
  const [result, setResult] = useState<TeamResult>();
  const [problem, setProblem] = useState<string>();
  const [attempt, setAttempt] = useState(0);
  const themeReady = useHuntTheme(result?.ok ? result.value.huntId : undefined);

  useEffect(() => {
    let current = true;
    getTeam(gameId, teamId).then(
      (loaded) => {
        if (current) setResult(loaded);
      },
      (error: unknown) => {
        if (current) setProblem(describe(error));
      },
    );
    return () => {
      current = false;
    };
  }, [gameId, teamId, attempt]);

  function tryAgain() {
    setProblem(undefined);
    setAttempt(attempt + 1);
  }

  if (problem) {
    return (
      <Notice>
        <p role="alert">{problem}</p>
        <Button onClick={tryAgain}>Try again</Button>
      </Notice>
    );
  }
  if (result && !result.ok) {
    return (
      <Notice>
        <p role="alert">{REFUSALS[result.reason]}</p>
      </Notice>
    );
  }
  if (!result || !themeReady) {
    return (
      <Notice>
        <p role="status">Loading…</p>
      </Notice>
    );
  }
  return (
    <Notice>
      <h1>{result.value.name}</h1>
    </Notice>
  );
}

function describe(error: unknown) {
  if (error instanceof TypeError) return "We couldn’t connect. Check your signal and try again.";
  console.error(error);
  return "Something went wrong. Please try again.";
}
