import styles from "./group-heading.module.css";

export function GroupHeading({ label, done, total }: { label: string; done: number; total: number }) {
  return (
    <div className={styles.group}>
      <h2 className={styles.label}>{label}</h2>
      <span className={styles.count}>
        {done} of {total} done
      </span>
    </div>
  );
}
