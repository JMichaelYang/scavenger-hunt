import type { OpenQuestDto, TeamProgressDto } from "@scavenger-hunt/sdk";
import { BackButton } from "../components/back-button";
import { Picture } from "../components/picture";
import { useAnswer } from "../state/use-answer";
import type { Game } from "../state/use-game";
import { useQuestType } from "../theme/use-theme";
import { GameHud } from "./game-hud";
import { Passed } from "./passed";
import { TaskAnswer } from "./task-answer";
import { TaskHints } from "./task-hints";
import styles from "./task-page.module.css";

type TaskPageProps = {
  task: OpenQuestDto;
  progress: TeamProgressDto;
  endsAt: number;
  onBack: () => void;
} & Pick<Game, "submitAnswer" | "buyHint" | "refresh">;

export function TaskPage({ task, progress, endsAt, onBack, submitAnswer, buyHint, refresh }: TaskPageProps) {
  const { label, color } = useQuestType(task.type);
  const { accepted, passed, field } = useAnswer(task.id, progress.submissions, submitAnswer);

  if (passed) return <Passed title={task.title} points={task.points} onBack={onBack} />;

  return (
    <main className={styles.screen}>
      <GameHud points={progress.score} endsAt={endsAt}>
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
      {task.images.length > 0 && (
        <div className={styles.pictures}>
          {task.images.map((image) => (
            <Picture key={image} src={image} />
          ))}
        </div>
      )}
      <TaskHints
        task={task}
        done={accepted !== undefined}
        score={progress.score}
        buyHint={buyHint}
        refresh={refresh}
      />
      <TaskAnswer answerType={task.answerType} accepted={accepted} field={field} />
    </main>
  );
}
