import type { OpenQuestDto } from "@scavenger-hunt/sdk";
import { BackButton } from "../components/back-button";
import { useQuestType } from "../theme/use-theme";
import { GameHud } from "./game-hud";
import styles from "./task-page.module.css";

type TaskPageProps = { task: OpenQuestDto; score: number; endsAt: number; onBack: () => void };

export function TaskPage({ task, score, endsAt, onBack }: TaskPageProps) {
  const { label, color } = useQuestType(task.type);

  return (
    <main className={styles.screen}>
      <GameHud points={score} endsAt={endsAt}>
        <BackButton onClick={onBack}>All tasks</BackButton>
      </GameHud>
      <header className={styles.header} style={{ background: color }}>
        <div>
          <p className={styles.type}>{label}</p>
          <h1 className={styles.title}>{task.title}</h1>
        </div>
        <p className={styles.points}>
          {task.points} <span className={styles.unit}>points</span>
        </p>
      </header>
      <p className={styles.description}>{task.description}</p>
    </main>
  );
}
