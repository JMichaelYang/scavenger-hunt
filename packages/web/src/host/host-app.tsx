import { ComingSoon } from "./screens/coming-soon";
import { Game } from "./screens/game";
import { Games } from "./screens/games";
import { HostsOnly } from "./screens/hosts-only";
import { useGames } from "./state/use-games";
import { useHostKey } from "./state/use-host-key";
import { useHostPage } from "./state/use-host-page";

export function HostApp() {
  const [hostKey, forgetKey] = useHostKey();

  if (hostKey === undefined) return <HostsOnly />;
  return <HostScreens key={hostKey} hostKey={hostKey} forgetKey={forgetKey} />;
}

function HostScreens({ hostKey, forgetKey }: { hostKey: string; forgetKey: () => void }) {
  const { page, open, goBack } = useHostPage();
  const list = useGames(hostKey, forgetKey);

  switch (page.name) {
    case "games":
      return <Games list={list} onOpen={open} />;
    case "newGame":
      return <ComingSoon title="New game" backLabel="Games" onBack={goBack} />;
    case "game":
      return (
        <Game
          key={page.gameId}
          hostKey={hostKey}
          forgetKey={forgetKey}
          gameId={page.gameId}
          onBack={goBack}
          onDeleted={() => {
            list.forgetGame(page.gameId);
            goBack();
          }}
        />
      );
    case "team":
      return <ComingSoon title="Team" backLabel="All teams" onBack={goBack} />;
  }
}
