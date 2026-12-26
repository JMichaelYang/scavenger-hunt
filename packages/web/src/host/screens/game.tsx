import type { HuntSummaryDto } from "@scavenger-hunt/sdk";
import { BackButton } from "../../components/back-button";
import { Band } from "../../components/band";
import { Loading } from "../../components/loading";
import { ProblemMessage } from "../../components/problem-message";
import { Strip } from "../../components/strip";
import { HostScreen } from "../components/host-screen";
import { useHostGame } from "../state/use-host-game";
import styles from "./game.module.css";
import { LiveGame } from "./live-game";
import { Ready } from "./ready";

type GameProps = {
  hostKey: string;
  forgetKey: () => void;
  gameId: string;
  hunts?: HuntSummaryDto[];
  onBack: () => void;
  onDeleted: () => void;
  onOpenTeam: (teamId: string) => void;
};

export function Game({ hostKey, forgetKey, gameId, hunts, onBack, onDeleted, onOpenTeam }: GameProps) {
  const game = useHostGame(hostKey, forgetKey, gameId);
  const { overview, stage, problem, refresh } = game;

  if (problem && (!overview || !problem.canRetry)) {
    return (
      <HostScreen top={<BackButton onClick={onBack}>Games</BackButton>}>
        <Band title={gameId} color="waiting" />
        <div className={styles.problem}>
          <ProblemMessage problem={problem} tryAgain={refresh} />
        </div>
      </HostScreen>
    );
  }
  if (!overview) return <Loading />;

  const screen = { game, overview, onBack, onDeleted };
  return (
    <>
      {stage === "before" ? <Ready {...screen} hunts={hunts} /> : <LiveGame {...screen} onOpenTeam={onOpenTeam} />}
      {problem && (
        <Strip>
          <ProblemMessage problem={problem} tryAgain={refresh} />
        </Strip>
      )}
    </>
  );
}
