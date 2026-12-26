import type { ReactNode } from "react";
import styles from "./task-section.module.css";

export function TaskSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={styles.section}>
      <h2 className={styles.title}>{title}</h2>
      {children}
    </section>
  );
}
