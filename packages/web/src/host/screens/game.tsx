import type { HuntSummaryDto } from "@scavenger-hunt/sdk";
import { BackButton } from "../../components/back-button";
import { Band } from "../../components/band";
import { Loading } from "../../components/loading";
import { ProblemMessage } from "../../components/problem-message";
import { Strip } from "../../components/strip";
import { HostScreen } from "../components/host-screen";
import { useHostGame } from "../state/use-host-game";
import { OpenAnswerContext } from "../state/use-open-answer";
import { useSeenEvents } from "../state/use-seen-events";
import { Answer } from "./answer";
import styles from "./game.module.css";
import { LiveGame } from "./live-game";
import { Ready } from "./ready";
import { Team } from "./team";

type GameProps = {
  hostKey: string;
  forgetKey: () => void;
  gameId: string;
  teamId?: string;
  submissionId?: string;
  hunts?: HuntSummaryDto[];
  onBack: () => void;
  onDeleted: () => void;
  onOpenTeam: (teamId: string) => void;
  onOpenAnswer: (teamId: string, submissionId: string) => void;
};

export function Game(props: GameProps) {
  const { hostKey, forgetKey, gameId, teamId, submissionId, hunts, onBack, onDeleted, onOpenTeam, onOpenAnswer } = props;
  const game = useHostGame(hostKey, forgetKey, gameId);
  const seenEvents = useSeenEvents(gameId, teamId);
  const { overview, stage, problem, refresh } = game;
  const above = submissionId !== undefined ? "Back" : teamId === undefined ? "Games" : "All teams";

  if (problem && (!overview || !problem.canRetry)) {
    return (
      <HostScreen top={<BackButton onClick={onBack}>{above}</BackButton>}>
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
      {teamId !== undefined && submissionId !== undefined ? (
        <Answer key={submissionId} {...screen} teamId={teamId} submissionId={submissionId} />
      ) : teamId !== undefined ? (
        <OpenAnswerContext value={(id) => onOpenAnswer(teamId, id)}>
          <Team key={teamId} {...screen} teamId={teamId} seenEvents={seenEvents} />
        </OpenAnswerContext>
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
