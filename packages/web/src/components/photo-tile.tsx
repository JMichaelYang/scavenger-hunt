import { useState } from "react";
import { LinkButton } from "./link-button";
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
  const [shownSrc, setShownSrc] = useState<string>();
  const loading = !broken && (src === undefined || (kind === "photo" && shownSrc !== src));

  return (
    <div className={styles.tile}>
      {loading && <div className={styles.loading} />}
      {broken && <p className={styles.broken}>This {kind} can’t be shown</p>}
      {src !== undefined && !broken && (
        <button
          type="button"
          className={styles.open}
          aria-label={`Open ${kind} full screen`}
          onClick={() => setOpen(true)}
        >
          {kind === "video" ? (
            <video
              className={styles.media}
              src={`${src}#t=0.001`}
              preload="metadata"
              muted
              playsInline
              onError={onError}
            />
          ) : (
            <img
              className={styles.media}
              src={src}
              alt=""
              decoding="async"
              onLoad={() => setShownSrc(src)}
              onError={onError}
            />
          )}
        </button>
      )}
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
