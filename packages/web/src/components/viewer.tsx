import { Modal } from "./modal";
import styles from "./viewer.module.css";

export type MediaKind = "photo" | "video";

type ViewerProps = { kind: MediaKind; src: string; onError?: () => void; onClose: () => void };

export function Viewer({ kind, src, onError, onClose }: ViewerProps) {
  return (
    <Modal label={kind === "video" ? "Video" : "Picture"} className={styles.viewer} onClose={onClose}>
      {kind === "video" ? (
        <video className={styles.media} src={src} controls autoPlay playsInline onError={onError} />
      ) : (
        <img className={styles.media} src={src} alt="" onClick={onClose} onError={onError} />
      )}
      <button type="button" className={styles.close} onClick={onClose}>
        Tap to close
      </button>
    </Modal>
  );
}
