import type { GameOverviewDto } from "@scavenger-hunt/sdk";
import type { HostGame } from "../state/use-host-game";
import { ComingSoon } from "./coming-soon";

type ReadyProps = { game: HostGame; overview: GameOverviewDto; onBack: () => void; onDeleted: () => void };

export function Ready({ overview, onBack }: ReadyProps) {
  return <ComingSoon title={overview.id} backLabel="Games" onBack={onBack} />;
}
