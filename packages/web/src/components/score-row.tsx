import styles from "./score-row.module.css";

type ScoreRowProps = { place: number; teamName: string; score: number; mine: boolean };

export function ScoreRow({ place, teamName, score, mine }: ScoreRowProps) {
  return (
    <div className={mine ? styles.mine : styles.row}>
      <span className={styles.number}>{place}</span>
      <span>{teamName}</span>
      <span className={styles.number}>{score}</span>
    </div>
  );
}
