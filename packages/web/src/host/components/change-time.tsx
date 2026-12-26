import { useState } from "react";
import { serverNow } from "../../api/server-time";
import { Button } from "../../components/button";
import { Sheet } from "../../components/sheet";
import { useAction } from "../state/use-action";
import type { HostGame } from "../state/use-host-game";
import styles from "./change-time.module.css";
import { formatTimeOfDay } from "./format-moment";

const MINUTE_MS = 60_000;

type ChangeTimeProps = { endsAt: number; over: boolean; changeEnd: HostGame["changeEnd"] };

export function ChangeTime(props: ChangeTimeProps) {
  const [asking, setAsking] = useState(false);

  return (
    <>
      <Button onDark onClick={() => setAsking(true)}>
        {props.over ? "Add more time" : "Change the time"}
      </Button>
      {asking && <TimeSheet {...props} onClose={() => setAsking(false)} />}
    </>
  );
}

function TimeSheet({ endsAt, over, changeEnd, onClose }: ChangeTimeProps & { onClose: () => void }) {
  const { busy, problem, run } = useAction();
  const inLastMinute = endsAt <= serverNow() + MINUTE_MS;

  function add(minutes: number) {
    const now = serverNow();
    const wanted = Math.max(now, endsAt) + minutes * MINUTE_MS;
    void run(() => changeEnd(Math.max(now + MINUTE_MS, wanted)));
  }

  return (
    <Sheet
      title={over ? "Add more time" : "Change the time"}
      text={
        over
          ? "The game starts again on every phone, with this much time left."
          : `Ends at ${formatTimeOfDay(endsAt)}. Every phone updates by itself.`
      }
      problem={problem}
      onClose={onClose}
    >
      <div className={styles.choices}>
        {(over ? [10, 30] : [-10, 10, 30]).map((minutes) => (
          <Button key={minutes} disabled={busy || (minutes < 0 && inLastMinute)} onClick={() => add(minutes)}>
            {minutes < 0 ? "−" : "+"}
            {Math.abs(minutes)} min
          </Button>
        ))}
      </div>
      <Button primary onClick={onClose}>
        {over ? "Cancel" : "Done"}
      </Button>
    </Sheet>
  );
}
