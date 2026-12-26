import type { ReactNode } from "react";
import styles from "./host-screen.module.css";

export function HostScreen({ top, children }: { top?: ReactNode; children: ReactNode }) {
  return (
    <main className={styles.screen}>
      {top && <div className={styles.top}>{top}</div>}
      {children}
    </main>
  );
}
