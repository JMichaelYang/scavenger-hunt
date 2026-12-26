import type { ReactNode } from "react";
import { Hud } from "../components/hud";
import { useSecondsLeft } from "../state/use-clock";

type GameHudProps = { points: number; endsAt: number; children: ReactNode };

export function GameHud({ points, endsAt, children }: GameHudProps) {
  return (
    <Hud points={points} secondsLeft={useSecondsLeft(endsAt)}>
      {children}
    </Hud>
  );
}
