import { useId } from "react";
import fieldStyles from "./field.module.css";
import styles from "./stepper.module.css";

type StepperProps = {
  label: string;
  value: string;
  lessLabel: string;
  moreLabel: string;
  atMin: boolean;
  atMax: boolean;
  onLess: () => void;
  onMore: () => void;
};

export function Stepper({ label, value, lessLabel, moreLabel, atMin, atMax, onLess, onMore }: StepperProps) {
  const labelId = useId();

  return (
    <div role="group" aria-labelledby={labelId}>
      <span id={labelId} className={fieldStyles.label}>
        {label}
      </span>
      <div className={styles.stepper}>
        <button type="button" className={styles.button} aria-label={lessLabel} disabled={atMin} onClick={onLess}>
          −
        </button>
        <output className={styles.value}>{value}</output>
        <button type="button" className={styles.button} aria-label={moreLabel} disabled={atMax} onClick={onMore}>
          +
        </button>
      </div>
    </div>
  );
}
