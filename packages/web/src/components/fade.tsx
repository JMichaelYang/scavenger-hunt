import { useEffect, useEffectEvent } from "react";
import styles from "./fade.module.css";

const LONGEST_FADE_MS = 600;

export function Fade({ covered, onCovered }: { covered: boolean; onCovered: () => void }) {
  const finish = useEffectEvent(onCovered);

  useEffect(() => {
    if (!covered) return;
    const timer = setTimeout(() => finish(), LONGEST_FADE_MS);
    return () => clearTimeout(timer);
  }, [covered]);

  return (
    <div
      className={covered ? styles.covered : styles.clear}
      aria-hidden="true"
      onTransitionEnd={() => {
        if (covered) onCovered();
      }}
    />
  );
}
