import type { GameOverviewDto, SubmissionDto, TeamEventDto, TeamOverviewDto } from "@scavenger-hunt/sdk";
import { Button } from "../../components/button";
import { describeEvent } from "../state/describe-event";
import { findFinish } from "../state/find-finish";
import { useAction } from "../state/use-action";
import type { HostGame } from "../state/use-host-game";
import { useOpenAnswer } from "../state/use-open-answer";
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
  const openAnswer = useOpenAnswer();
  const { text, questTitle, points } = describeEvent(event, team, overview);
  const submission = findSubmission(event, team);
  const flag = submission && FLAGS[submission.status];
  const media = submission?.answer.type === "media" ? submission.answer.media[0] : undefined;
  const canAccept = !media && submission?.status === "incorrect" && !findFinish(team, submission.questId);
  const quiet = event.type !== "answerSubmitted" && event.type !== "hintBought";
  const className = [styles.row, isNew && styles.new, quiet && styles.quiet].filter(Boolean).join(" ");

  const content = (
    <>
      {media && <Thumbnail media={media} teamId={team.id} getMediaUrl={game.getMediaUrl} />}
      <span className={styles.words}>
        <span className={styles.text}>{text}</span>
        {questTitle !== undefined && <span>{questTitle}</span>}
        <span>{formatAge(event.at, now)}</span>
        {flag && <span className={styles.flag}>{flag}</span>}
      </span>
      {points ? <span className={styles.points}>{formatPoints(points)}</span> : null}
      {canAccept && <Accept submission={submission} setSubmissionStatus={game.setSubmissionStatus} />}
    </>
  );

  if (!media || !submission) return <div className={className}>{content}</div>;
  return (
    <button type="button" className={className} onClick={() => openAnswer(submission.id)}>
      {content}
    </button>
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
