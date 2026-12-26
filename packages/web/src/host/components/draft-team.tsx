import type { PlayerDto, QuestSummaryDto } from "@scavenger-hunt/sdk";
import { Button } from "../../components/button";
import { Chip } from "../../components/chip";
import fieldStyles from "../../components/field.module.css";
import { NextIcon } from "../../components/icons";
import { TextField } from "../../components/text-field";
import { describeUnlock, getQuestTitle } from "../state/describe-unlock";
import type { DraftTeam as Team } from "../state/use-draft-game";
import styles from "./draft-team.module.css";

type DraftTeamProps = {
  team: Team;
  quests?: QuestSummaryDto[];
  onRename: (name: string) => void;
  onPick: (player: PlayerDto) => void;
  onOverride: (questId?: string) => void;
};

export function DraftTeam({ team, quests, onRename, onPick, onOverride }: DraftTeamProps) {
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
      {quests && <Overrides unlocks={team.unlocks} quests={quests} onOpen={onOverride} />}
    </li>
  );
}

type OverridesProps = {
  unlocks: Team["unlocks"];
  quests: QuestSummaryDto[];
  onOpen: (questId?: string) => void;
};

function Overrides({ unlocks, quests, onOpen }: OverridesProps) {
  const opensAtStart = quests.some((quest) => (unlocks[quest.id] ?? quest.unlock).type === "atStart");
  const canAdd = quests.some((quest) => !unlocks[quest.id]);

  return (
    <div>
      <span className={fieldStyles.label}>Task overrides</span>
      <div className={styles.overrides}>
        {Object.entries(unlocks).map(([questId, unlock]) => (
          <button key={questId} type="button" className={styles.override} onClick={() => onOpen(questId)}>
            <span>
              <strong className={styles.task}>{getQuestTitle(questId, quests)}</strong>
              <span className={styles.rule}>Opens {describeUnlock(unlock, quests)}</span>
            </span>
            <NextIcon />
          </button>
        ))}
        {!opensAtStart && (
          <p className={styles.warning} role="status">
            Nothing opens at the start for this team.
          </p>
        )}
        {canAdd && (
          <Button quiet onClick={() => onOpen()}>
            Add an override
          </Button>
        )}
      </div>
    </div>
  );
}
