import type { ReactNode } from "react";
import { formatTime } from "./format-time";
import styles from "./hud.module.css";

const LOW_SECONDS = 10 * 60;

type HudProps = { points: number; secondsLeft: number; children?: ReactNode };

export function Hud({ points, secondsLeft, children }: HudProps) {
  return (
    <div className={styles.hud}>
      {children && <div className={styles.top}>{children}</div>}
      <div>
        <span className={styles.label}>Points</span>
        <span className={styles.points}>{points}</span>
      </div>
      <TimeLeft secondsLeft={secondsLeft} />
    </div>
  );
}

export function TimeLeft({ secondsLeft }: { secondsLeft: number }) {
  return (
    <div className={styles.time}>
      <span className={styles.label}>Time left</span>
      <span className={secondsLeft > 0 && secondsLeft < LOW_SECONDS ? styles.low : styles.clock}>{formatTime(secondsLeft)}</span>
    </div>
  );
}
