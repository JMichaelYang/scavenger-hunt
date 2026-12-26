import { useId } from "react";
import styles from "./choice-list.module.css";
import fieldStyles from "./field.module.css";
import { CheckIcon } from "./icons";

type BaseProps = {
  label: string;
  options: { value: string; label: string; detail?: string }[];
};

type ChoiceListProps = BaseProps & { value?: string; onChange: (value: string) => void };

export function ChoiceList({ value, onChange, ...props }: ChoiceListProps) {
  return <Choices {...props} type="radio" chosen={value === undefined ? [] : [value]} onPick={onChange} />;
}

type MultiChoiceListProps = BaseProps & { values: string[]; onChange: (values: string[]) => void };

export function MultiChoiceList({ values, onChange, ...props }: MultiChoiceListProps) {
  const toggle = (value: string) =>
    onChange(values.includes(value) ? values.filter((other) => other !== value) : [...values, value]);

  return <Choices {...props} type="checkbox" chosen={values} onPick={toggle} />;
}

type ChoicesProps = BaseProps & {
  type: "radio" | "checkbox";
  chosen: string[];
  onPick: (value: string) => void;
};

function Choices({ label, options, type, chosen, onPick }: ChoicesProps) {
  const name = useId();

  return (
    <fieldset className={styles.list}>
      <legend className={fieldStyles.label}>{label}</legend>
      {options.map((option) => (
        <label key={option.value} className={styles.choice}>
          <span>{option.label}</span>
          {option.detail && <span className={styles.detail}>{option.detail}</span>}
          {type === "checkbox" && (
            <span className={styles.check}>
              <CheckIcon />
            </span>
          )}
          <input
            type={type}
            name={name}
            className={styles.input}
            checked={chosen.includes(option.value)}
            onChange={() => onPick(option.value)}
          />
        </label>
      ))}
    </fieldset>
  );
}
