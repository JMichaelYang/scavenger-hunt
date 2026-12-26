import type { ReactNode } from "react";
import styles from "./group-heading.module.css";

export function GroupHeading({ label, children }: { label: string; children?: ReactNode }) {
  return (
    <div className={styles.group}>
      <h2 className={styles.label}>{label}</h2>
      {children && <span className={styles.count}>{children}</span>}
    </div>
  );
}
