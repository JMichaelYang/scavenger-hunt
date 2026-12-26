import { useTheme } from "../../theme/use-theme";
import styles from "./hosts-only.module.css";

export function HostsOnly() {
  const { pictures } = useTheme();

  return (
    <main className={styles.screen}>
      <img className={styles.picture} src={pictures.waiting} alt="" />
      <div className={styles.text}>
        <h1 className={styles.title}>Hosts only</h1>
        <p className={styles.help}>Open your private host link on this phone. You only need to do it once.</p>
      </div>
    </main>
  );
}
