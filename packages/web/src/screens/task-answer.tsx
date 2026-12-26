import type { AnswerDto } from "@scavenger-hunt/sdk";
import type { ComponentProps } from "react";
import { AnswerField } from "../components/answer-field";
import styles from "./task-answer.module.css";
import { TaskSection } from "./task-section";

type TaskAnswerProps = { accepted?: AnswerDto; field: ComponentProps<typeof AnswerField> };

export function TaskAnswer({ accepted, field }: TaskAnswerProps) {
  if (accepted?.type === "text") {
    return (
      <TaskSection title="Your answer">
        <p className={styles.right}>“{accepted.text.trim()}” is right.</p>
      </TaskSection>
    );
  }
  return (
    <TaskSection title="Answer">
      <AnswerField {...field} />
    </TaskSection>
  );
}
