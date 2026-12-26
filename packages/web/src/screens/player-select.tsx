import type { TeamDetailsDto } from "@scavenger-hunt/sdk";
import { PlayerButton } from "../components/player-button";
import { useTheme } from "../theme/use-theme";
import styles from "./player-select.module.css";

type PlayerSelectProps = { team: TeamDetailsDto; onChoose: (playerId: string) => void };

export function PlayerSelect({ team, onChoose }: PlayerSelectProps) {
  const { pictures } = useTheme();

  return (
    <main className={styles.screen}>
      <header className={styles.header}>
        <p className={styles.label}>Your team</p>
        <h1 className={styles.team}>{team.name}</h1>
      </header>
      <h2 className={styles.question}>Who are you?</h2>
      <div className={styles.players}>
        {team.players.map(({ id, name }) => (
          <PlayerButton key={id} name={name} onClick={() => onChoose(id)} />
        ))}
      </div>
      <img className={styles.picture} src={pictures.team} alt="" />
    </main>
  );
}
