import { useTheme } from "../theme/use-theme";
import styles from "./passed.module.css";

type PassedProps = { title: string; points: number; onBack: () => void };

export function Passed({ title, points, onBack }: PassedProps) {
  const { phrases } = useTheme();

  return (
    <button type="button" className={styles.passed} onClick={onBack}>
      <span className={styles.phrase}>{phrases.passed}</span>
      <span className={styles.points}>+{points}</span>
      <span className={styles.task}>{title}</span>
      <span className={styles.back}>Back to tasks</span>
    </button>
  );
}
