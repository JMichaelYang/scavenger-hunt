import type { GameOverviewDto, SubmissionDto, TeamEventDto, TeamOverviewDto } from "@scavenger-hunt/sdk";
import { Button } from "../../components/button";
import { describeEvent } from "../state/describe-event";
import { findFinish } from "../state/find-finish";
import { useAction } from "../state/use-action";
import type { HostGame } from "../state/use-host-game";
import styles from "./event-row.module.css";
import { formatAge } from "./format-age";
import { Thumbnail } from "./thumbnail";

const FLAGS: Record<SubmissionDto["status"], string | undefined> = {
  accepted: undefined,
  disqualified: "Turned down",
  incorrect: "Wrong",
};

type EventRowProps = {
  event: TeamEventDto;
  isNew: boolean;
  team: TeamOverviewDto;
  overview: GameOverviewDto;
  game: HostGame;
  now: number;
};

export function EventRow({ event, isNew, team, overview, game, now }: EventRowProps) {
  const { text, questTitle, points } = describeEvent(event, team, overview);
  const submission = findSubmission(event, team);
  const flag = submission && FLAGS[submission.status];
  const media = submission?.answer.type === "media" ? submission.answer.media[0] : undefined;
  const canAccept = submission?.status === "incorrect" && !findFinish(team, submission.questId);
  const quiet = event.type !== "answerSubmitted" && event.type !== "hintBought";

  return (
    <div className={[styles.row, isNew && styles.new, quiet && styles.quiet].filter(Boolean).join(" ")}>
      {media && <Thumbnail media={media} teamId={team.id} getMediaUrl={game.getMediaUrl} />}
      <div className={styles.words}>
        <p className={styles.text}>{text}</p>
        {questTitle !== undefined && <p>{questTitle}</p>}
        <p>{formatAge(event.at, now)}</p>
        {flag && <p className={styles.flag}>{flag}</p>}
      </div>
      {points ? <p className={styles.points}>{formatPoints(points)}</p> : null}
      {canAccept && <Accept submission={submission} setSubmissionStatus={game.setSubmissionStatus} />}
    </div>
  );
}

type AcceptProps = { submission: SubmissionDto; setSubmissionStatus: HostGame["setSubmissionStatus"] };

function Accept({ submission, setSubmissionStatus }: AcceptProps) {
  const { busy, problem, run } = useAction();
  const accept = () => run(() => setSubmissionStatus({ submissionId: submission.id, status: "accepted" }));
  const label = submission.answer.type === "text" ? `Accept “${submission.answer.text}”` : undefined;

  return (
    <>
      <div className={styles.accept}>
        <Button disabled={busy} aria-label={label} onClick={accept}>
          Accept
        </Button>
      </div>
      {problem && (
        <p role="alert" className={styles.problem}>
          {problem}
        </p>
      )}
    </>
  );
}

function findSubmission(event: TeamEventDto, team: TeamOverviewDto): SubmissionDto | undefined {
  if (event.type !== "answerSubmitted") return undefined;
  return team.progress.submissions.find(({ id }) => id === event.submissionId);
}

function formatPoints(points: number): string {
  return points > 0 ? `+${points}` : `−${-points}`;
}
