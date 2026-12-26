import { Button } from "./button";
import { formatTime } from "./format-time";
import styles from "./hint.module.css";
import { Picture } from "./picture";

export function OpenHint({ text, images }: { text: string; images: string[] }) {
  return (
    <div className={styles.hint}>
      {text}
      {images.map((image) => (
        <Picture key={image} src={image} />
      ))}
    </div>
  );
}

export function HintForSale({ cost, onClick }: { cost: number; onClick: () => void }) {
  return <Button onClick={onClick}>Get a hint for {cost} points</Button>;
}

export function TimedHint({ secondsLeft }: { secondsLeft: number }) {
  return <Button disabled>Next hint in {formatTime(secondsLeft)}</Button>;
}
