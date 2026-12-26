import styles from "./chip.module.css";

type ChipProps = { name: string; removable?: boolean; onClick: () => void };

export function Chip({ name, removable = false, onClick }: ChipProps) {
  return (
    <button
      type="button"
      className={styles.chip}
      aria-label={removable ? `Remove ${name}` : undefined}
      onClick={onClick}
    >
      <span>{name}</span>
      {removable && <span aria-hidden="true">×</span>}
    </button>
  );
}
