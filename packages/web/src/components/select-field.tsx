import { useId } from "react";
import fieldStyles from "./field.module.css";
import styles from "./select-field.module.css";

type SelectFieldProps = {
  label: string;
  options: { value: string; label: string }[];
  value: string;
  onChange: (value: string) => void;
};

export function SelectField({ label, options, value, onChange }: SelectFieldProps) {
  const selectId = useId();

  return (
    <div>
      <label htmlFor={selectId} className={fieldStyles.label}>
        {label}
      </label>
      <select
        id={selectId}
        className={styles.select}
        value={value}
        onChange={(event) => onChange(event.target.value)}
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );
}
