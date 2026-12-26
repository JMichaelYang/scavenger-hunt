import type { TeamDetailsDto } from "@scavenger-hunt/sdk";
import { useState } from "react";
import { Button } from "./components/button";
import { Fade } from "./components/fade";
import { Notice } from "./components/notice";
import { ProblemMessage } from "./components/problem-message";
import { Strip } from "./components/strip";
import { Landing } from "./screens/landing";
import { PlayerSelect } from "./screens/player-select";
import { Waiting } from "./screens/waiting";
import { useGame } from "./state/use-game";
import { usePictureReady } from "./theme/use-picture-ready";
import { useHuntTheme, useTheme } from "./theme/use-theme";

type Game = ReturnType<typeof useGame>;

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
    return <Notice>{message ?? <p role="status">Loading…</p>}</Notice>;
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
  const { stage, player, choosePlayer } = game;
  const switchPlayer = () => fadeTo(() => choosePlayer(undefined));

  if (!player) return <PlayerSelect team={team} onChoose={(id) => fadeTo(() => choosePlayer(id))} />;
  if (stage === "before") {
    return <Waiting playerName={player.name} teamName={team.name} onSwitchPlayer={switchPlayer} />;
  }
  return (
    <Notice>
      <h1>{team.name}</h1>
      <Button onClick={switchPlayer}>Not you?</Button>
    </Notice>
  );
}
