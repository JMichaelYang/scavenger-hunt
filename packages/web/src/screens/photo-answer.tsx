import type { SubmissionDto } from "@scavenger-hunt/sdk";
import { useState } from "react";
import { Button } from "../components/button";
import { ChooseFilesButton, TakePhotoButton, TakeVideoButton } from "../components/file-button";
import { PhotoGrid } from "../components/photo-grid";
import { PhotoTile } from "../components/photo-tile";
import type { PhotoStatus } from "../components/photo-tile";
import { findFileProblem } from "../state/check-file";
import type { Upload } from "../state/uploads";
import type { Game } from "../state/use-game";
import type { Uploads } from "../state/use-uploads";
import styles from "./photo-answer.module.css";
import { SentTile } from "./sent-tile";
import { TaskSection } from "./task-section";

type PhotoAnswerProps = {
  taskId: string;
  teamId: string;
  submissions: SubmissionDto[];
  uploads: Uploads;
  getMediaUrl: Game["getMediaUrl"];
};

export function PhotoAnswer({ taskId, teamId, submissions, uploads, getMediaUrl }: PhotoAnswerProps) {
  const [fileProblems, setFileProblems] = useState<string[]>([]);
  const answers = submissions.filter(({ questId }) => questId === taskId);
  const accepted = getMedia(answers, "accepted");
  const turnedDown = getMedia(answers, "disqualified");
  const batches = uploads.batches.filter((batch) => batch.taskId === taskId);
  const files = batches.flatMap((batch) => batch.uploads);
  const heldUp = batches.some(
    (batch) => batch.uploads.length > 1 && batch.uploads.some(({ status }) => status === "failed"),
  );
  const done = accepted.length > 0;
  const hasPhotos = done || files.length > 0;

  function choose(chosen: File[]) {
    const checked = chosen.map((file) => ({ file, problem: findFileProblem(file) }));
    setFileProblems(checked.flatMap(({ problem }) => problem ?? []));
    const usable = checked.filter(({ problem }) => problem === undefined).map(({ file }) => file);
    if (usable.length > 0) uploads.add(taskId, usable);
  }

  return (
    <TaskSection title={done ? "Your answer" : "Send your proof"}>
      {turnedDown.length > 0 && (
        <>
          <p className={styles.note}>Your host turned this down.{!done && " Send something else to finish the task."}</p>
          <div className={styles.photos}>
            <PhotoGrid>
              {turnedDown.map((media) => (
                <SentTile key={media.id} media={media} teamId={teamId} getMediaUrl={getMediaUrl} />
              ))}
            </PhotoGrid>
          </div>
        </>
      )}
      {hasPhotos && (
        <div className={styles.photos}>
          <PhotoGrid>
            {accepted.map((media) => (
              <SentTile
                key={media.id}
                media={media}
                teamId={teamId}
                status={{ type: "sent" }}
                getMediaUrl={getMediaUrl}
              />
            ))}
            {files.map((upload) => (
              <UploadTile key={upload.mediaId} upload={upload} uploads={uploads} />
            ))}
          </PhotoGrid>
        </div>
      )}
      {heldUp && <p className={styles.note}>Your answer goes in once every file is sent or left out.</p>}
      {batches.map(
        ({ requestId, status, problem }) =>
          status === "failed" && (
            <div key={requestId} className={styles.retry}>
              <p role="alert" className={styles.problem}>
                Your answer didn’t send. {problem}
              </p>
              <Button primary onClick={() => uploads.retryAnswer(requestId)}>
                Try again
              </Button>
            </div>
          ),
      )}
      {fileProblems.map((problem, index) => (
        <p key={index} role="alert" className={styles.problem}>
          {problem}
        </p>
      ))}
      <div className={styles.buttons}>
        <TakePhotoButton onFiles={choose} />
        <TakeVideoButton onFiles={choose} />
        <ChooseFilesButton onFiles={choose} />
      </div>
    </TaskSection>
  );
}

function UploadTile({ upload, uploads }: { upload: Upload; uploads: Uploads }) {
  const [broken, setBroken] = useState(false);

  return (
    <PhotoTile
      kind={upload.kind}
      src={upload.localUrl}
      broken={broken}
      status={toPhotoStatus(upload, uploads)}
      onError={() => setBroken(true)}
    />
  );
}

function toPhotoStatus({ mediaId, status, percent }: Upload, { retryFile, leaveOut }: Uploads): PhotoStatus {
  if (status === "stored") return { type: "sent" };
  if (status === "sending") return { type: "sending", percent };
  return { type: "failed", onRetry: () => retryFile(mediaId), onLeaveOut: () => leaveOut(mediaId) };
}

function getMedia(answers: SubmissionDto[], wanted: SubmissionDto["status"]) {
  return answers.flatMap(({ answer, status }) => (status === wanted && answer.type === "media" ? answer.media : []));
}
