import type { ReactNode } from "react";
import styles from "./back-button.module.css";
import { BackIcon } from "./icons";

export function BackButton({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button type="button" className={styles.back} onClick={onClick}>
      <BackIcon />
      {children}
    </button>
  );
}
