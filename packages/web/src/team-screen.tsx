import { useEffect, useState } from "react";
import { getTeam } from "./api/get-team";
import { ThemeProvider } from "./theme/theme-provider";

type TeamResult = Awaited<ReturnType<typeof getTeam>>;

const REFUSALS = {
  gameNotFound: "We can’t find this game. Check the link with your host.",
  teamNotFound: "We can’t find this team. Check the link with your host.",
};

export function TeamScreen({ gameId, teamId }: { gameId: string; teamId: string }) {
  const [result, setResult] = useState<TeamResult>();
  const [problem, setProblem] = useState<string>();
  const [attempt, setAttempt] = useState(0);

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
      <>
        <p role="alert">{problem}</p>
        <button type="button" onClick={tryAgain}>
          Try again
        </button>
      </>
    );
  }
  if (!result) return <p role="status">Loading…</p>;
  if (!result.ok) return <p role="alert">{REFUSALS[result.reason]}</p>;
  return (
    <ThemeProvider huntId={result.value.huntId}>
      <h1>{result.value.name}</h1>
    </ThemeProvider>
  );
}

function describe(error: unknown) {
  if (error instanceof TypeError) return "We couldn’t connect. Check your signal and try again.";
  console.error(error);
  return "Something went wrong. Please try again.";
}
