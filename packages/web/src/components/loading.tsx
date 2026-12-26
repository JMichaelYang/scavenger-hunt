import styles from "./loading.module.css";

export function Loading() {
  return (
    <div className={styles.screen} role="status">
      <div className={styles.circle} />
      <span className={styles.label}>Loading</span>
    </div>
  );
}
