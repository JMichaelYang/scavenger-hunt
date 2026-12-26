import { useState } from "react";
import styles from "./media-preview.module.css";
import type { MediaKind } from "./viewer";

type MediaPreviewProps = {
  kind: MediaKind;
  src?: string;
  broken?: boolean;
  onOpen?: () => void;
  onError?: () => void;
};

export function MediaPreview({ kind, src, broken = false, onOpen, onError }: MediaPreviewProps) {
  const [shownSrc, setShownSrc] = useState<string>();

  if (broken) return <p className={styles.broken}>This {kind} can’t be shown</p>;
  if (src === undefined) return <div className={styles.loading} />;

  const media =
    kind === "video" ? (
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
    );

  return (
    <>
      {kind === "photo" && shownSrc !== src && <div className={styles.loading} />}
      {onOpen ? (
        <button type="button" className={styles.open} aria-label={`Open ${kind} full screen`} onClick={onOpen}>
          {media}
        </button>
      ) : (
        media
      )}
    </>
  );
}
