import { lazy, Suspense } from "react";
import { Loading } from "./components/loading";
import { Notice } from "./components/notice";
import { ProblemNotice } from "./components/problem-notice";
import { describeFailure } from "./state/messages";
import { TeamScreen } from "./team-screen";

const HostApp = lazy(() =>
  import("./host/host-app").then(({ HostApp }) => ({ default: HostApp }), showLoadFailure),
);

export function App() {
  const [, page, gameId, teamId] = location.pathname.split("/");

  if (page === "host") {
    return (
      <Suspense fallback={<Loading />}>
        <HostApp />
      </Suspense>
    );
  }
  if (page !== "play" || !gameId || !teamId) {
    return (
      <Notice>
        <p>This link isn’t complete. Ask your host for your team’s link.</p>
      </Notice>
    );
  }
  return <TeamScreen gameId={gameId} teamId={teamId} />;
}

function showLoadFailure(error: unknown) {
  const problem = { message: describeFailure(error), canRetry: true };
  return { default: () => <ProblemNotice problem={problem} tryAgain={async () => location.reload()} /> };
}
