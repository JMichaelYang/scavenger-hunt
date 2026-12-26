import type { GameOverviewDto } from "@scavenger-hunt/sdk";
import type { HostGame } from "../state/use-host-game";
import { ComingSoon } from "./coming-soon";

type LiveGameProps = { game: HostGame; overview: GameOverviewDto; onBack: () => void; onDeleted: () => void };

export function LiveGame({ overview, onBack }: LiveGameProps) {
  return <ComingSoon title={overview.id} backLabel="Games" onBack={onBack} />;
}
