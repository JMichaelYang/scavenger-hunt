import type { GameOverviewDto } from "@scavenger-hunt/sdk";
import { useNow } from "../../state/use-clock";
import { ChangeTime } from "../components/change-time";
import { DeleteGame } from "../components/delete-game";
import { EndGame } from "../components/end-game";
import { HostHud } from "../components/host-hud";
import { HostScreen } from "../components/host-screen";
import { TeamRow } from "../components/team-row";
import type { HostGame } from "../state/use-host-game";
import styles from "./live-game.module.css";

type LiveGameProps = {
  game: HostGame;
  overview: GameOverviewDto;
  onBack: () => void;
  onDeleted: () => void;
  onOpenTeam: (teamId: string) => void;
};

export function LiveGame({ game, overview, onBack, onDeleted, onOpenTeam }: LiveGameProps) {
  const now = useNow();
  const { endsAt = now } = overview;
  const { stage, changeEnd, deleteGame } = game;
  const teams = overview.teams.toSorted((a, b) => b.progress.score - a.progress.score);

  return (
    <HostScreen>
      <HostHud gameId={overview.id} endsAt={endsAt} now={now} onBack={onBack} />
      {teams.map((team) => (
        <TeamRow key={team.id} team={team} overview={overview} now={now} onClick={() => onOpenTeam(team.id)} />
      ))}
      {stage === "over" ? (
        <div key="over" className={styles.actions}>
          <ChangeTime over endsAt={endsAt} changeEnd={changeEnd} />
          <DeleteGame deleteGame={deleteGame} onDeleted={onDeleted} />
        </div>
      ) : (
        <div key="running" className={styles.actions}>
          <ChangeTime over={false} endsAt={endsAt} changeEnd={changeEnd} />
          <EndGame changeEnd={changeEnd} />
        </div>
      )}
    </HostScreen>
  );
}
