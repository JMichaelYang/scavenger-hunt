import { BackButton } from "../../components/back-button";
import { TimeLeft } from "../../components/hud";
import hudStyles from "../../components/hud.module.css";
import { formatDay, formatTimeOfDay } from "./format-moment";
import styles from "./host-hud.module.css";

type HostHudProps = { gameId: string; endsAt: number; now: number; onBack: () => void };

export function HostHud({ gameId, endsAt, now, onBack }: HostHudProps) {
  const over = now >= endsAt;
  const endedEarlierDay = over && formatDay(endsAt) !== formatDay(now);

  return (
    <div className={hudStyles.hud}>
      <div className={hudStyles.top}>
        <BackButton onClick={onBack}>Games</BackButton>
        <h1 className={styles.game}>{gameId}</h1>
      </div>
      <div>
        <span className={hudStyles.label}>{over ? "Finished" : "Ends at"}</span>
        <span className={styles.end}>{endedEarlierDay ? formatDay(endsAt) : formatTimeOfDay(endsAt)}</span>
      </div>
      <TimeLeft secondsLeft={Math.max(0, Math.ceil((endsAt - now) / 1000))} />
    </div>
  );
}
