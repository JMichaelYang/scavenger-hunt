import styles from "./fade.module.css";

export function Fade({ covered, onCovered }: { covered: boolean; onCovered: () => void }) {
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
