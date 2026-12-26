import { Button } from "./button";
import styles from "./hint-sheet.module.css";
import { Modal } from "./modal";

type HintSheetProps = {
  cost: number;
  points: number;
  buying: boolean;
  problem?: string;
  onBuy: () => void;
  onClose: () => void;
};

export function HintSheet({ cost, points, buying, problem, onBuy, onClose }: HintSheetProps) {
  return (
    <Modal label="Get a hint" className={styles.sheet} onClose={onClose}>
      <h2 className={styles.title}>Spend {cost} points?</h2>
      <p className={styles.text}>Your whole team will see the hint. You have {points} points.</p>
      {problem && (
        <p role="alert" className={styles.problem}>
          {problem}
        </p>
      )}
      <Button primary disabled={buying} onClick={onBuy}>
        Get the hint
      </Button>
      <Button onClick={onClose}>Not yet</Button>
    </Modal>
  );
}
