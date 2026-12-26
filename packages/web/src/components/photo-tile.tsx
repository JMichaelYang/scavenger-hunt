import { useState } from "react";
import { LinkButton } from "./link-button";
import { MediaPreview } from "./media-preview";
import styles from "./photo-tile.module.css";
import { Viewer } from "./viewer";
import type { MediaKind } from "./viewer";

type PhotoTileProps = {
  kind: MediaKind;
  src?: string;
  broken?: boolean;
  status?: PhotoStatus;
  onError?: () => void;
};

export type PhotoStatus =
  | { type: "sending"; percent: number }
  | { type: "failed"; onRetry: () => void; onLeaveOut: () => void }
  | { type: "sent" };

export function PhotoTile({ kind, src, broken = false, status, onError }: PhotoTileProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className={styles.tile}>
      <MediaPreview kind={kind} src={src} broken={broken} onOpen={() => setOpen(true)} onError={onError} />
      {status && (
        <div className={styles.caption}>
          <Caption status={status} />
        </div>
      )}
      {open && src !== undefined && !broken && (
        <Viewer kind={kind} src={src} onError={onError} onClose={() => setOpen(false)} />
      )}
    </div>
  );
}

function Caption({ status }: { status: PhotoStatus }) {
  if (status.type === "sent") return "Sent";
  if (status.type === "failed") {
    return (
      <>
        <span role="alert">Didn’t send</span>
        <div className={styles.choices}>
          <span className={styles.retry}>
            <LinkButton onClick={status.onRetry}>Try again</LinkButton>
          </span>
          <LinkButton onClick={status.onLeaveOut}>Leave it out</LinkButton>
        </div>
      </>
    );
  }
  const percent = Math.round(status.percent);
  return (
    <>
      Sending {percent}%
      <div className={styles.track}>
        <div className={styles.bar} style={{ width: `${percent}%` }} />
      </div>
    </>
  );
}
