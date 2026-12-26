import type { AnswerDto, OpenQuestDto } from "@scavenger-hunt/sdk";
import type { ComponentProps } from "react";
import { AnswerField } from "../components/answer-field";
import styles from "./task-answer.module.css";
import { TaskSection } from "./task-section";

type TaskAnswerProps = {
  answerType: OpenQuestDto["answerType"];
  accepted?: AnswerDto;
  field: ComponentProps<typeof AnswerField>;
};

export function TaskAnswer({ answerType, accepted, field }: TaskAnswerProps) {
  if (accepted) {
    return (
      <TaskSection title="Your answer">
        <p className={styles.right}>
          {accepted.type === "text" ? `“${accepted.text.trim()}” is right.` : "Your team has finished this task."}
        </p>
      </TaskSection>
    );
  }
  if (answerType === "media") {
    return (
      <TaskSection title="Send your proof">
        <p className={styles.text}>You can’t send photos or videos here yet.</p>
      </TaskSection>
    );
  }
  return (
    <TaskSection title="Answer">
      <AnswerField {...field} />
    </TaskSection>
  );
}
