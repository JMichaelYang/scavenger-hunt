import { useQuestType } from "../theme/use-theme";
import { CameraIcon, CheckIcon, PencilIcon } from "./icons";
import styles from "./task-row.module.css";

type TaskRowProps = {
  title: string;
  type: string;
  answerType: "text" | "media";
  points: number;
  done: boolean;
  note?: string;
  onClick: () => void;
};

export function TaskRow({ title, type, answerType, points, done, note, onClick }: TaskRowProps) {
  const { color } = useQuestType(type);
  const AnswerIcon = answerType === "media" ? CameraIcon : PencilIcon;
  const answerLabel = answerType === "media" ? "Photo or video" : "Type an answer";

  return (
    <button
      type="button"
      className={done ? styles.done : styles.row}
      style={done ? undefined : { background: color }}
      onClick={onClick}
    >
      {done ? <CheckIcon /> : <AnswerIcon />}
      <span>
        <span className={styles.title}>{title}</span>
        <span className={styles.note}>{note ?? (done ? "Done" : answerLabel)}</span>
      </span>
      <span className={styles.points}>
        {done && "+"}
        {points}
        <span className={styles.unit}> points</span>
      </span>
    </button>
  );
}
