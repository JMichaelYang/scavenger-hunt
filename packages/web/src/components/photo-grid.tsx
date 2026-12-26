import type { ReactNode } from "react";
import styles from "./photo-grid.module.css";

export function PhotoGrid({ children }: { children: ReactNode }) {
  return <div className={styles.grid}>{children}</div>;
}
