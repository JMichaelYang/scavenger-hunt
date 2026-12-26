import type { TeamProgressDto } from "@scavenger-hunt/sdk";
import { GroupHeading } from "../components/group-heading";
import { LinkButton } from "../components/link-button";
import { TaskRow } from "../components/task-row";
import { groupTasks } from "../state/group-tasks";
import { getSendingState } from "../state/uploads";
import type { Batch } from "../state/uploads";
import { useTheme } from "../theme/use-theme";
import { GameHud } from "./game-hud";
import styles from "./task-list.module.css";

const SENDING_NOTES = { sending: "Sending…", failed: "Didn’t send" };

type TaskListProps = {
  progress: TeamProgressDto;
  batches: Batch[];
  endsAt: number;
  playerName: string;
  teamName: string;
  onSwitchPlayer: () => void;
  onOpen: (taskId: string) => void;
};

export function TaskList(props: TaskListProps) {
  const { progress, batches, endsAt, playerName, teamName, onSwitchPlayer, onOpen } = props;
  const groups = groupTasks(progress, useTheme());

  return (
    <main className={styles.screen}>
      <GameHud points={progress.score} endsAt={endsAt}>
        <span>
          {playerName}, {teamName}
        </span>
        <LinkButton onClick={onSwitchPlayer}>Not you?</LinkButton>
      </GameHud>
      {groups.length === 0 && <p className={styles.empty}>Your first tasks are on their way.</p>}
      {groups.map(({ label, tasks, doneCount }) => (
        <section key={label}>
          <GroupHeading label={label}>
            {doneCount} of {tasks.length} done
          </GroupHeading>
          {tasks.map(({ id, title, type, answerType, points, done }) => {
            const sendingState = getSendingState(batches.filter(({ taskId }) => taskId === id));
            return (
              <TaskRow
                key={id}
                title={title}
                type={type}
                answerType={answerType}
                points={points}
                done={done}
                note={sendingState && SENDING_NOTES[sendingState]}
                onClick={() => onOpen(id)}
              />
            );
          })}
        </section>
      ))}
    </main>
  );
}
