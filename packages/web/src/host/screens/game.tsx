import type { HuntSummaryDto } from "@scavenger-hunt/sdk";
import { BackButton } from "../../components/back-button";
import { Band } from "../../components/band";
import { Loading } from "../../components/loading";
import { ProblemMessage } from "../../components/problem-message";
import { Strip } from "../../components/strip";
import { HostScreen } from "../components/host-screen";
import { useHostGame } from "../state/use-host-game";
import { useSeenEvents } from "../state/use-seen-events";
import styles from "./game.module.css";
import { LiveGame } from "./live-game";
import { Ready } from "./ready";
import { Team } from "./team";

type GameProps = {
  hostKey: string;
  forgetKey: () => void;
  gameId: string;
  teamId?: string;
  hunts?: HuntSummaryDto[];
  onBack: () => void;
  onDeleted: () => void;
  onOpenTeam: (teamId: string) => void;
};

export function Game({ hostKey, forgetKey, gameId, teamId, hunts, onBack, onDeleted, onOpenTeam }: GameProps) {
  const game = useHostGame(hostKey, forgetKey, gameId);
  const seenEvents = useSeenEvents(gameId, teamId);
  const { overview, stage, problem, refresh } = game;

  if (problem && (!overview || !problem.canRetry)) {
    return (
      <HostScreen top={<BackButton onClick={onBack}>{teamId === undefined ? "Games" : "All teams"}</BackButton>}>
        <Band title={gameId} color="waiting" />
        <div className={styles.problem}>
          <ProblemMessage problem={problem} tryAgain={refresh} />
        </div>
      </HostScreen>
    );
  }
  if (!overview) return <Loading />;

  const screen = { game, overview, onBack };
  return (
    <>
      {teamId !== undefined ? (
        <Team key={teamId} {...screen} teamId={teamId} seenEvents={seenEvents} />
      ) : stage === "before" ? (
        <Ready {...screen} hunts={hunts} onDeleted={onDeleted} />
      ) : (
        <LiveGame {...screen} seenEvents={seenEvents} onDeleted={onDeleted} onOpenTeam={onOpenTeam} />
      )}
      {problem && (
        <Strip>
          <ProblemMessage problem={problem} tryAgain={refresh} />
        </Strip>
      )}
    </>
  );
}
