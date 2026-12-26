import type { ReactNode } from "react";
import styles from "./host-screen.module.css";

type HostScreenProps = { top?: ReactNode; light?: boolean; children: ReactNode };

export function HostScreen({ top, light = false, children }: HostScreenProps) {
  return (
    <main className={light ? styles.light : styles.screen}>
      {top && <div className={styles.top}>{top}</div>}
      {children}
    </main>
  );
}
