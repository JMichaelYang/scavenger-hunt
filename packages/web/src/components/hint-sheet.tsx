import { Button } from "./button";
import { Sheet } from "./sheet";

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
    <Sheet
      title={`Spend ${cost} points?`}
      label="Get a hint"
      text={`Your whole team will see the hint. You have ${points} points.`}
      problem={problem}
      onClose={onClose}
    >
      <Button primary disabled={buying} onClick={onBuy}>
        Get the hint
      </Button>
      <Button onClick={onClose}>Not yet</Button>
    </Sheet>
  );
}
