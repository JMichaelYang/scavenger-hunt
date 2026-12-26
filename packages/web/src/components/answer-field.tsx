import { useId } from "react";
import styles from "./answer-field.module.css";
import { Button } from "./button";

type AnswerFieldProps = {
  value: string;
  wrong: boolean;
  problem?: string;
  sending: boolean;
  onChange: (value: string) => void;
  onSubmit: () => void;
};

export function AnswerField({ value, wrong, problem, sending, onChange, onSubmit }: AnswerFieldProps) {
  const inputId = useId();
  const messageId = useId();

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (!sending) onSubmit();
      }}
    >
      <label htmlFor={inputId} className={styles.label}>
        Your answer
      </label>
      <input
        id={inputId}
        className={wrong ? styles.wrong : styles.input}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        required
        autoComplete="off"
        autoCapitalize="off"
        enterKeyHint="send"
        aria-invalid={wrong}
        aria-describedby={wrong ? messageId : undefined}
      />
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
