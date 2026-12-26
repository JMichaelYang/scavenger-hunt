import type { TeamDetailsDto } from "@scavenger-hunt/sdk";
import { useEffect, useState } from "react";
import { Fade } from "./components/fade";
import { Loading } from "./components/loading";
import { Notice } from "./components/notice";
import { ProblemMessage } from "./components/problem-message";
import { Strip } from "./components/strip";
import { Landing } from "./screens/landing";
import { PlayerSelect } from "./screens/player-select";
import { Results } from "./screens/results";
import { TaskList } from "./screens/task-list";
import { TaskPage } from "./screens/task-page";
import { Waiting } from "./screens/waiting";
import { useGame } from "./state/use-game";
import type { Game } from "./state/use-game";
import { useOpenTask } from "./state/use-open-task";
import { usePictureReady } from "./theme/use-picture-ready";
import { useHuntTheme, useTheme } from "./theme/use-theme";

export function TeamScreen({ gameId, teamId }: { gameId: string; teamId: string }) {
  const game = useGame(gameId, teamId);
  const { team, problem, refresh } = game;
  const themeReady = useHuntTheme(team?.huntId);
  const { pictures } = useTheme();
  const pictureReady = usePictureReady(themeReady ? pictures.landing : undefined);
  const [started, setStarted] = useState(false);
  const [afterFade, setAfterFade] = useState<() => void>();

  function fadeTo(change: () => void) {
    setAfterFade(() => change);
  }

  function finishFade() {
    window.scrollTo(0, 0);
    afterFade?.();
    setAfterFade(undefined);
  }

  const message = problem && <ProblemMessage problem={problem} tryAgain={refresh} />;

  if (!team || !pictureReady) {
    return message ? <Notice>{message}</Notice> : <Loading />;
  }
  return (
    <>
      {started ? (
        <GameScreen game={game} team={team} fadeTo={fadeTo} />
      ) : (
        <Landing huntName={team.huntName} onStart={() => fadeTo(() => setStarted(true))} />
      )}
      {started && message && <Strip>{message}</Strip>}
      <Fade covered={afterFade !== undefined} onCovered={finishFade} />
    </>
  );
}

type GameScreenProps = { game: Game; team: TeamDetailsDto; fadeTo: (change: () => void) => void };

function GameScreen({ game, team, fadeTo }: GameScreenProps) {
  const { stage, player, choosePlayer, progress, submitAnswer, buyHint, refresh } = game;
  const { taskId, openTask, closeTask } = useOpenTask();
  const switchPlayer = () => fadeTo(() => choosePlayer(undefined));

  const task = progress?.openQuests.find(({ id }) => id === taskId);
  const taskGone = taskId !== undefined && (stage === "over" || (progress !== undefined && !task));
  useEffect(() => {
    if (taskGone) closeTask();
  }, [taskGone, closeTask]);

  if (!player) return <PlayerSelect team={team} onChoose={(id) => fadeTo(() => choosePlayer(id))} />;
  if (stage === "over") return <Results game={game} playerName={player.name} teamId={team.id} onSwitchPlayer={switchPlayer} />;
  if (stage === "before" || team.endsAt === undefined) {
    return <Waiting playerName={player.name} teamName={team.name} onSwitchPlayer={switchPlayer} />;
  }
  if (!progress) return <Loading />;
  if (task) {
    return (
      <TaskPage
        key={task.id}
        task={task}
        progress={progress}
        endsAt={team.endsAt}
        onBack={closeTask}
        submitAnswer={submitAnswer}
        buyHint={buyHint}
        refresh={refresh}
      />
    );
  }
  return (
    <TaskList
      progress={progress}
      endsAt={team.endsAt}
      playerName={player.name}
      teamName={team.name}
      onSwitchPlayer={switchPlayer}
      onOpen={openTask}
    />
  );
}
