import type { ReactNode } from "react";
import { Modal } from "./modal";
import styles from "./sheet.module.css";

type SheetProps = {
  title: string;
  label?: string;
  text?: string;
  problem?: string;
  onClose: () => void;
  children: ReactNode;
};

export function Sheet({ title, label = title, text, problem, onClose, children }: SheetProps) {
  return (
    <Modal label={label} className={styles.sheet} onClose={onClose}>
      <h2 className={styles.title}>{title}</h2>
      {text && <p className={styles.text}>{text}</p>}
      {problem && (
        <p role="alert" className={styles.problem}>
          {problem}
        </p>
      )}
      {children}
    </Modal>
  );
}
