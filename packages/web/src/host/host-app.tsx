import { useEffect } from "react";
import { Loading } from "../components/loading";
import { ComingSoon } from "./screens/coming-soon";
import { DraftTeams } from "./screens/draft-teams";
import { Game } from "./screens/game";
import { Games } from "./screens/games";
import { HostsOnly } from "./screens/hosts-only";
import { NewGame } from "./screens/new-game";
import { hasDrawnTeams, useDraftGame } from "./state/use-draft-game";
import { useGames } from "./state/use-games";
import { useHostKey } from "./state/use-host-key";
import { useHostPage } from "./state/use-host-page";
import { useHunts } from "./state/use-hunts";

export function HostApp() {
  const [hostKey, forgetKey] = useHostKey();

  if (hostKey === undefined) return <HostsOnly />;
  return <HostScreens key={hostKey} hostKey={hostKey} forgetKey={forgetKey} />;
}

function HostScreens({ hostKey, forgetKey }: { hostKey: string; forgetKey: () => void }) {
  const { page, open, goBack, replaceAll } = useHostPage();
  const list = useGames(hostKey, forgetKey);
  const huntList = useHunts(hostKey, forgetKey);
  const draftGame = useDraftGame();

  switch (page.name) {
    case "games":
      return <Games list={list} onOpen={open} />;
    case "newGame":
      return (
        <NewGame
          hostKey={hostKey}
          forgetKey={forgetKey}
          huntList={huntList}
          games={list.games}
          draftGame={draftGame}
          onDrawn={() => open({ name: "newTeams" })}
          onBack={goBack}
        />
      );
    case "newTeams":
      if (!hasDrawnTeams(draftGame.draft)) return <Leave goBack={goBack} />;
      return (
        <DraftTeams
          hostKey={hostKey}
          forgetKey={forgetKey}
          draftGame={draftGame}
          refreshGames={list.refresh}
          onCreated={(gameId) => {
            replaceAll({ name: "game", gameId });
            draftGame.clear();
          }}
          onBack={goBack}
        />
      );
    case "game":
      return (
        <Game
          key={page.gameId}
          hostKey={hostKey}
          forgetKey={forgetKey}
          gameId={page.gameId}
          hunts={huntList.hunts}
          onBack={goBack}
          onDeleted={() => {
            list.forgetGame(page.gameId);
            goBack();
          }}
          onOpenTeam={(teamId) => open({ name: "team", gameId: page.gameId, teamId })}
        />
      );
    case "team":
      return <ComingSoon title="Team" backLabel="All teams" onBack={goBack} />;
  }
}

function Leave({ goBack }: { goBack: () => void }) {
  useEffect(() => {
    const timer = setTimeout(goBack);
    return () => clearTimeout(timer);
  }, [goBack]);

  return <Loading />;
}
