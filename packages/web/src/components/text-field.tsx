import { useId } from "react";
import fieldStyles from "./field.module.css";
import styles from "./text-field.module.css";

type TextFieldProps = {
  label: string;
  value: string;
  placeholder?: string;
  note?: string;
  onChange: (value: string) => void;
};

export function TextField({ label, value, placeholder, note, onChange }: TextFieldProps) {
  const inputId = useId();
  const noteId = useId();

  return (
    <div>
      <label htmlFor={inputId} className={fieldStyles.label}>
        {label}
      </label>
      <input
        id={inputId}
        className={styles.input}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        autoComplete="off"
        aria-describedby={note ? noteId : undefined}
      />
      {note && (
        <p id={noteId} className={styles.note}>
          {note}
        </p>
      )}
    </div>
  );
}
