import { useId } from "react";
import styles from "./answer-field.module.css";
import { Button } from "./button";
import { TextField } from "./text-field";

type AnswerFieldProps = {
  value: string;
  wrong: boolean;
  problem?: string;
  sending: boolean;
  onChange: (value: string) => void;
  onSubmit: () => void;
};

export function AnswerField({ value, wrong, problem, sending, onChange, onSubmit }: AnswerFieldProps) {
  const messageId = useId();

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (!sending) onSubmit();
      }}
    >
      <div className={styles.field}>
        <TextField
          label="Your answer"
          value={value}
          onChange={onChange}
          large
          onPaper
          required
          autoCapitalize="off"
          enterKeyHint="send"
          aria-invalid={wrong}
          aria-describedby={wrong ? messageId : undefined}
        />
      </div>
      {wrong && (
        <p id={messageId} role="alert" className={styles.message}>
          Not quite. Have another go.
        </p>
      )}
      {problem && (
        <p ref={scrollToMiddle} role="alert" className={styles.message}>
          {problem}
        </p>
      )}
      <Button type="submit" primary disabled={sending}>
        Send answer
      </Button>
    </form>
  );
}

function scrollToMiddle(element: HTMLElement | null) {
  element?.scrollIntoView({ block: "center" });
}
