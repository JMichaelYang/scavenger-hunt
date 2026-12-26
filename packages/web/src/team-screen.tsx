import type { TeamDetailsDto } from "@scavenger-hunt/sdk";
import { useEffect, useState } from "react";
import { Button } from "./components/button";
import { Fade } from "./components/fade";
import { Loading } from "./components/loading";
import { ProblemMessage } from "./components/problem-message";
import { ProblemNotice } from "./components/problem-notice";
import { Strip } from "./components/strip";
import { Landing } from "./screens/landing";
import { PlayerSelect } from "./screens/player-select";
import { Results } from "./screens/results";
import { TaskList } from "./screens/task-list";
import { TaskPage } from "./screens/task-page";
import { Waiting } from "./screens/waiting";
import { REFUSALS } from "./state/messages";
import { getSendingState } from "./state/uploads";
import { useGame } from "./state/use-game";
import type { Game } from "./state/use-game";
import { useOpenTask } from "./state/use-open-task";
import { useUploads } from "./state/use-uploads";
import type { Uploads } from "./state/use-uploads";
import { usePictureReady } from "./theme/use-picture-ready";
import { useHuntTheme, useTheme } from "./theme/use-theme";

export function TeamScreen({ gameId, teamId }: { gameId: string; teamId: string }) {
  const game = useGame(gameId, teamId);
  const uploads = useUploads(game);
  const { team, player, problem, refresh } = game;
  const themeReady = useHuntTheme(team?.huntId);
  const { pictures } = useTheme();
  const [started, setStarted] = useState(false);
  const pictureReady = usePictureReady(themeReady && !started ? pictures.landing : undefined);
  const [afterFade, setAfterFade] = useState<() => void>();

  if (player && !started) setStarted(true);

  function fadeTo(change: () => void) {
    setAfterFade(() => change);
  }

  function finishFade() {
    window.scrollTo(0, 0);
    afterFade?.();
    setAfterFade(undefined);
  }

  if (!team || !themeReady || !(started || pictureReady)) {
    return problem ? <ProblemNotice problem={problem} tryAgain={refresh} /> : <Loading />;
  }
  return (
    <>
      {started ? (
        <GameScreen game={game} uploads={uploads} team={team} fadeTo={fadeTo} />
      ) : (
        <Landing huntName={team.huntName} onStart={() => fadeTo(() => setStarted(true))} />
      )}
      {started && problem && (
        <Strip>
          <ProblemMessage problem={problem} tryAgain={refresh} />
        </Strip>
      )}
      <Fade covered={afterFade !== undefined} onCovered={finishFade} />
    </>
  );
}

type GameScreenProps = {
  game: Game;
  uploads: Uploads;
  team: TeamDetailsDto;
  fadeTo: (change: () => void) => void;
};

function GameScreen({ game, uploads, team, fadeTo }: GameScreenProps) {
  const { stage, player, choosePlayer, progress, submitAnswer, buyHint, getMediaUrl, refresh } = game;
  const { taskId, openTask, closeTask } = useOpenTask();
  const switchPlayer = () => fadeTo(() => choosePlayer(undefined));

  const task = progress?.openQuests.find(({ id }) => id === taskId);
  const taskGone = taskId !== undefined && (stage === "over" || (progress !== undefined && !task));
  useEffect(() => {
    if (taskGone) closeTask();
  }, [taskGone, closeTask]);

  if (!player) return <PlayerSelect team={team} onChoose={(id) => fadeTo(() => choosePlayer(id))} />;
  if (stage === "over") {
    return (
      <>
        <Results game={game} playerName={player.name} teamId={team.id} onSwitchPlayer={switchPlayer} />
        {getSendingState(uploads.batches) === "failed" && (
          <Strip>
            <p role="status">{REFUSALS.gameNotRunning} Your last photos didn’t send.</p>
            <Button onClick={uploads.discardFailed}>OK</Button>
          </Strip>
        )}
      </>
    );
  }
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
        teamId={team.id}
        uploads={uploads}
        onBack={closeTask}
        submitAnswer={submitAnswer}
        buyHint={buyHint}
        getMediaUrl={getMediaUrl}
        refresh={refresh}
      />
    );
  }
  return (
    <TaskList
      progress={progress}
      batches={uploads.batches}
      endsAt={team.endsAt}
      playerName={player.name}
      teamName={team.name}
      onSwitchPlayer={switchPlayer}
      onOpen={openTask}
    />
  );
}
