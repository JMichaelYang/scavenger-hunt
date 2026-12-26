import { useEffect } from "react";
import { Loading } from "../components/loading";
import { ProblemNotice } from "../components/problem-notice";
import { DraftTeams } from "./screens/draft-teams";
import { Game } from "./screens/game";
import { Games } from "./screens/games";
import { HostsOnly } from "./screens/hosts-only";
import { NewGame } from "./screens/new-game";
import { TaskOverride } from "./screens/task-override";
import { hasDrawnTeams, useDraftGame } from "./state/use-draft-game";
import { useGames } from "./state/use-games";
import { useHostKey } from "./state/use-host-key";
import { useHostPage } from "./state/use-host-page";
import { useHunts } from "./state/use-hunts";
import type { HuntList } from "./state/use-hunts";
import { useForgetDeletedGames } from "./state/use-seen-events";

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
  const draftHunt = huntList.hunts?.find((hunt) => hunt.id === draftGame.draft.huntId);
  useForgetDeletedGames(list.games);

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
      if (!hasDrawnTeams(draftGame.draft)) return <Leave key={page.name} goBack={goBack} />;
      if (!huntList.hunts) return <HuntsPending huntList={huntList} />;
      return (
        <DraftTeams
          hostKey={hostKey}
          forgetKey={forgetKey}
          draftGame={draftGame}
          quests={draftHunt?.quests}
          refreshGames={list.refresh}
          onOverride={(teamIndex, questId) => open({ name: "taskOverride", teamIndex, questId })}
          onCreated={(gameId) => {
            replaceAll({ name: "game", gameId });
            draftGame.clear();
          }}
          onBack={goBack}
        />
      );
    case "taskOverride": {
      const { teamIndex, questId } = page;
      const team = hasDrawnTeams(draftGame.draft) ? draftGame.draft.teams[teamIndex] : undefined;
      if (!team || (questId !== undefined && !team.unlocks[questId])) {
        return <Leave key={page.name} goBack={goBack} />;
      }
      if (!huntList.hunts) return <HuntsPending huntList={huntList} />;
      if (!draftHunt) return <Leave key={page.name} goBack={goBack} />;
      return (
        <TaskOverride
          key={`${teamIndex}/${questId}`}
          teamName={team.name.trim() || `team ${teamIndex + 1}`}
          unlocks={team.unlocks}
          hunt={draftHunt}
          editing={questId}
          onSave={(newQuestId, unlock) => {
            if (questId !== undefined && questId !== newQuestId) draftGame.removeOverride(teamIndex, questId);
            draftGame.setOverride(teamIndex, newQuestId, unlock);
            goBack();
          }}
          onRemove={(oldQuestId) => {
            draftGame.removeOverride(teamIndex, oldQuestId);
            goBack();
          }}
          onBack={goBack}
        />
      );
    }
    case "game":
    case "team":
    case "answer":
      return (
        <Game
          key={page.gameId}
          hostKey={hostKey}
          forgetKey={forgetKey}
          gameId={page.gameId}
          teamId={page.name === "game" ? undefined : page.teamId}
          submissionId={page.name === "answer" ? page.submissionId : undefined}
          hunts={huntList.hunts}
          onBack={goBack}
          onDeleted={() => {
            list.forgetGame(page.gameId);
            goBack();
          }}
          onOpenTeam={(teamId) => open({ name: "team", gameId: page.gameId, teamId })}
          onOpenAnswer={(teamId, submissionId) => open({ name: "answer", gameId: page.gameId, teamId, submissionId })}
        />
      );
  }
}

function HuntsPending({ huntList: { problem, load } }: { huntList: HuntList }) {
  return problem ? <ProblemNotice problem={problem} tryAgain={load} /> : <Loading />;
}

function Leave({ goBack }: { goBack: () => void }) {
  useEffect(() => {
    const timer = setTimeout(goBack);
    return () => clearTimeout(timer);
  }, [goBack]);

  return <Loading />;
}
