import { Notice } from "./components/notice";
import { TeamScreen } from "./team-screen";

export function App() {
  const [, page, gameId, teamId] = location.pathname.split("/");

  if (page !== "play" || !gameId || !teamId) {
    return (
      <Notice>
        <p>This link isn’t complete. Ask your host for your team’s link.</p>
      </Notice>
    );
  }
  return <TeamScreen gameId={gameId} teamId={teamId} />;
}
