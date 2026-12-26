import type { PlayerDto } from "@scavenger-hunt/sdk";
import { Chip } from "../../components/chip";
import { TextField } from "../../components/text-field";
import type { DraftTeam as Team } from "../state/use-draft-game";
import styles from "./draft-team.module.css";

type DraftTeamProps = { team: Team; onRename: (name: string) => void; onPick: (player: PlayerDto) => void };

export function DraftTeam({ team, onRename, onPick }: DraftTeamProps) {
  return (
    <li className={styles.team}>
      <TextField label="Team name" value={team.name} maxLength={40} autoCapitalize="words" onChange={onRename} />
      {team.players.length > 0 ? (
        <div className={styles.players}>
          {team.players.map((player) => (
            <Chip key={player.id} name={player.name} onClick={() => onPick(player)} />
          ))}
        </div>
      ) : (
        <p className={styles.empty}>No players yet</p>
      )}
    </li>
  );
}
