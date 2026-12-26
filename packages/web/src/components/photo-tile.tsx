import { useState } from "react";
import { LinkButton } from "./link-button";
import styles from "./photo-tile.module.css";
import { Viewer } from "./viewer";
import type { MediaKind } from "./viewer";

type PhotoTileProps = { kind: MediaKind; src: string; status?: PhotoStatus };

export type PhotoStatus =
  | { type: "sending"; percent: number }
  | { type: "failed"; onRetry: () => void }
  | { type: "sent" };

export function PhotoTile({ kind, src, status }: PhotoTileProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className={styles.tile}>
      <button
        type="button"
        className={styles.open}
        aria-label={`Open ${kind} full screen`}
        onClick={() => setOpen(true)}
      >
        {kind === "video" ? (
          <video className={styles.media} src={`${src}#t=0.001`} preload="metadata" muted playsInline />
        ) : (
          <img className={styles.media} src={src} alt="" />
        )}
      </button>
      {status && (
        <div className={styles.caption}>
          <Caption status={status} />
        </div>
      )}
      {open && <Viewer kind={kind} src={src} onClose={() => setOpen(false)} />}
    </div>
  );
}

function Caption({ status }: { status: PhotoStatus }) {
  if (status.type === "sent") return "Sent";
  if (status.type === "failed") {
    return (
      <>
        <span role="alert">Didn’t send</span>
        <div className={styles.retry}>
          <LinkButton onClick={status.onRetry}>Try again</LinkButton>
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
