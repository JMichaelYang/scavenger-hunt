import { useTheme } from "../theme/use-theme";
import styles from "./landing.module.css";

export function Landing({ huntName, onStart }: { huntName: string; onStart: () => void }) {
  const { phrases, pictures } = useTheme();

  return (
    <button type="button" className={styles.landing} onClick={onStart}>
      <img className={styles.picture} src={pictures.landing} alt={huntName} />
      <span className={styles.start}>{phrases.start}</span>
    </button>
  );
}
