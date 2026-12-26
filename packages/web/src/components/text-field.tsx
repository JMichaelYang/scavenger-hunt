import { useId } from "react";
import type { ComponentProps } from "react";
import fieldStyles from "./field.module.css";
import styles from "./text-field.module.css";

type TextFieldProps = Omit<ComponentProps<"input">, "id" | "className" | "value" | "onChange"> & {
  label: string;
  value: string;
  note?: string;
  large?: boolean;
  onPaper?: boolean;
  onChange: (value: string) => void;
};

export function TextField({ label, note, large = false, onPaper = false, onChange, ...props }: TextFieldProps) {
  const inputId = useId();
  const noteId = useId();
  const classNames = [styles.input, large && styles.large, onPaper && styles.onPaper];

  return (
    <div>
      <label htmlFor={inputId} className={fieldStyles.label}>
        {label}
      </label>
      <input
        autoComplete="off"
        aria-describedby={note ? noteId : undefined}
        {...props}
        id={inputId}
        className={classNames.filter(Boolean).join(" ")}
        onChange={(event) => onChange(event.target.value)}
      />
      {note && (
        <p id={noteId} className={styles.note}>
          {note}
        </p>
      )}
    </div>
  );
}
