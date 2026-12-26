import type { GameOverviewDto } from "@scavenger-hunt/sdk";
import { useState } from "react";
import { BackButton } from "../../components/back-button";
import { Band } from "../../components/band";
import { Button } from "../../components/button";
import { GroupHeading } from "../../components/group-heading";
import { useNow } from "../../state/use-clock";
import { CopyButton } from "../components/copy-button";
import { DeleteGame } from "../components/delete-game";
import { formatMoment } from "../components/format-moment";
import { HostScreen } from "../components/host-screen";
import { StartLaterSheet } from "../components/start-later-sheet";
import { StartNowSheet } from "../components/start-now-sheet";
import type { HostGame } from "../state/use-host-game";
import { useHuntDuration } from "../state/use-hunt-duration";
import styles from "./ready.module.css";

type ReadyProps = {
  hostKey: string;
  game: HostGame;
  overview: GameOverviewDto;
  onBack: () => void;
  onDeleted: () => void;
};

export function Ready({ hostKey, game, overview, onBack, onDeleted }: ReadyProps) {
  const { id: gameId, huntId, huntName, startsAt, teams } = overview;
  const now = useNow();
  const durationMs = useHuntDuration(hostKey, huntId);
  const [sheet, setSheet] = useState<"now" | "later">();

  const starts = startsAt === undefined ? "Not started." : `Starts ${formatMoment(startsAt, now)}.`;
  const closeSheet = () => setSheet(undefined);

  return (
    <HostScreen top={<BackButton onClick={onBack}>Games</BackButton>}>
      <Band title={gameId} text={`${huntName}. ${starts}`} color="waiting" />
      <GroupHeading label="Team links" />
      <ul className={styles.teams}>
        {teams.map(({ id, name, players }) => (
          <li key={id} className={styles.team}>
            <div>
              <h3 className={styles.name}>{name}</h3>
              <p className={styles.players}>{players.map((player) => player.name).join(", ")}</p>
            </div>
            <CopyButton compact link={toTeamLink(gameId, id)} label="Copy link" />
          </li>
        ))}
      </ul>
      <div className={styles.actions}>
        <Button primary onDark onClick={() => setSheet("now")}>
          Start now
        </Button>
        <Button onDark onClick={() => setSheet("later")}>
          {startsAt === undefined ? "Start later" : "Change start time"}
        </Button>
        <DeleteGame deleteGame={game.deleteGame} onDeleted={onDeleted} />
      </div>
      {sheet === "now" && (
        <StartNowSheet
          teamCount={teams.length}
          durationMs={durationMs}
          startGame={game.startGame}
          onClose={closeSheet}
        />
      )}
      {sheet === "later" && (
        <StartLaterSheet startsAt={startsAt} startGame={game.startGame} onClose={closeSheet} />
      )}
    </HostScreen>
  );
}

function toTeamLink(gameId: string, teamId: string): string {
  return `${location.origin}/play/${encodeURIComponent(gameId)}/${encodeURIComponent(teamId)}`;
}
