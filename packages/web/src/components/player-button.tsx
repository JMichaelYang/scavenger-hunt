import { NextIcon } from "./icons";
import styles from "./player-button.module.css";

export function PlayerButton({ name, onClick }: { name: string; onClick: () => void }) {
  return (
    <button type="button" className={styles.player} onClick={onClick}>
      <span>{name}</span>
      <NextIcon />
    </button>
  );
}
