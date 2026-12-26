import { useState } from "react";
import styles from "./picture.module.css";
import { Viewer } from "./viewer";

export function Picture({ src }: { src: string }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        className={styles.picture}
        aria-label="Open picture full screen"
        onClick={() => setOpen(true)}
      >
        <img className={styles.image} src={src} alt="" />
      </button>
      {open && <Viewer kind="photo" src={src} onClose={() => setOpen(false)} />}
    </>
  );
}
