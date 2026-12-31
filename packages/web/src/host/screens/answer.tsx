import type { GameOverviewDto, MediaDto, QuestOverviewDto, SubmissionDto, TeamOverviewDto } from "@scavenger-hunt/sdk";
import { BackButton } from "../../components/back-button";
import { Band } from "../../components/band";
import { Button } from "../../components/button";
import { PhotoGrid } from "../../components/photo-grid";
import { Picture } from "../../components/picture";
import { SentTile } from "../../screens/sent-tile";
import { useNow } from "../../state/use-clock";
import { formatAge } from "../components/format-age";
import { HostScreen } from "../components/host-screen";
import { TurnDown } from "../components/turn-down";
import { getPlayerName, nameMedia } from "../state/describe-event";
import { findFinish, hasOtherFinish } from "../state/find-finish";
import { useAction } from "../state/use-action";
import type { HostGame } from "../state/use-host-game";
import styles from "./answer.module.css";

type AnswerProps = {
  game: HostGame;
  overview: GameOverviewDto;
  teamId: string;
  submissionId: string;
  onBack: () => void;
};

export function Answer({ game, overview, teamId, submissionId, onBack }: AnswerProps) {
  const now = useNow();
  const team = overview.teams.find(({ id }) => id === teamId);
  const submission = team?.progress.submissions.find(({ id }) => id === submissionId);
  const quest = overview.quests.find(({ id }) => id === submission?.questId);
  const top = <BackButton onClick={onBack}>Back</BackButton>;

  if (!team || !quest || submission?.answer.type !== "media") {
    return (
      <HostScreen top={top}>
        <Band title="Nothing to see here" color="waiting" />
        <p className={styles.message}>We can’t find any photos or videos at this address. Go back to the team.</p>
      </HostScreen>
    );
  }

  const { media } = submission.answer;
  const { setSubmissionStatus, getMediaUrl, stage } = game;
  const tiles = media.map((item) => (
    <SentTile key={item.id} media={item} teamId={team.id} getMediaUrl={getMediaUrl} />
  ));

  return (
    <HostScreen light top={top}>
      <div className={styles.media}>{tiles.length > 1 ? <PhotoGrid>{tiles}</PhotoGrid> : tiles}</div>
      <div className={styles.details}>
        <div>
          <h1 className={styles.title}>{quest.title}</h1>
          <p className={styles.sender}>
            {getPlayerName(team, submission.playerId)}, {team.name}, {formatAge(submission.submittedAt, now)}
          </p>
        </div>
        <p className={styles.description}>{quest.description}</p>
        {quest.images.map((image) => (
          <Picture key={image} src={image} />
        ))}
        {submission.status === "accepted" ? (
          <>
            <p className={styles.accepted}>{describeAccepted(team, submission, quest)}</p>
            <TurnDown
              submissionId={submission.id}
              cost={describeCost(team, submission, quest, media, stage === "over")}
              setSubmissionStatus={setSubmissionStatus}
            />
          </>
        ) : (
          <>
            <p className={styles.turnedDown}>Turned down, no points</p>
            <AcceptAfterAll submissionId={submission.id} setSubmissionStatus={setSubmissionStatus} />
          </>
        )}
      </div>
    </HostScreen>
  );
}

type AcceptAfterAllProps = { submissionId: string; setSubmissionStatus: HostGame["setSubmissionStatus"] };

function AcceptAfterAll({ submissionId, setSubmissionStatus }: AcceptAfterAllProps) {
  const { busy, problem, run } = useAction();

  return (
    <>
      {problem && (
        <p role="alert" className={styles.turnedDown}>
          {problem}
        </p>
      )}
      <Button
        primary
        disabled={busy}
        onClick={() => run(() => setSubmissionStatus({ submissionId, status: "accepted" }))}
      >
        Accept after all
      </Button>
    </>
  );
}

function describeAccepted(team: TeamOverviewDto, submission: SubmissionDto, quest: QuestOverviewDto): string {
  const earned = findFinish(team, quest.id)?.id === submission.id;
  return earned ? `Accepted, ${quest.points} points` : "Accepted, but another answer already earned the points";
}

function describeCost(
  team: TeamOverviewDto,
  submission: SubmissionDto,
  quest: QuestOverviewDto,
  media: MediaDto[],
  over: boolean,
): string {
  const points = hasOtherFinish(team, submission)
    ? `${team.name} keeps the ${quest.points} points, because another accepted answer covers this task.`
    : `${team.name} loses ${quest.points} points${over ? "" : " and can send something else"}.`;
  return `${points} The ${nameMedia(media)} ${media.length === 1 ? "stays" : "stay"} out of the final gallery.`;
}
