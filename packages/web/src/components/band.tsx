import type { Theme } from "@scavenger-hunt/hunts/themes";
import styles from "./band.module.css";

type BandProps = {
  title: string;
  text?: string;
  value?: string | number;
  color: keyof Theme["colors"];
};

export function Band({ title, text, value, color }: BandProps) {
  return (
    <div className={styles.band} style={{ background: `var(--${color})` }}>
      <div>
        <h1 className={styles.title}>{title}</h1>
        {text !== undefined && <p className={styles.text}>{text}</p>}
      </div>
      {value !== undefined && <p className={styles.value}>{value}</p>}
    </div>
  );
}
