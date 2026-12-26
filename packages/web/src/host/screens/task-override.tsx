import type { HuntSummaryDto, QuestUnlockDto } from "@scavenger-hunt/sdk";
import { useState } from "react";
import { BackButton } from "../../components/back-button";
import { Band } from "../../components/band";
import { Button } from "../../components/button";
import { ChoiceList, MultiChoiceList } from "../../components/choice-list";
import { SelectField } from "../../components/select-field";
import { Stepper } from "../../components/stepper";
import { HostScreen } from "../components/host-screen";
import { describeUnlock } from "../state/describe-unlock";
import type { DraftTeam } from "../state/use-draft-game";
import { useUnlockForm } from "../state/use-unlock-form";
import type { UnlockForm } from "../state/use-unlock-form";
import styles from "./task-override.module.css";

type TaskOverrideProps = {
  teamName: string;
  unlocks: DraftTeam["unlocks"];
  hunt: HuntSummaryDto;
  editing?: string;
  onSave: (questId: string, unlock: QuestUnlockDto) => void;
  onRemove: (questId: string) => void;
  onBack: () => void;
};

export function TaskOverride({ teamName, unlocks, hunt, editing, onSave, onRemove, onBack }: TaskOverrideProps) {
  const { quests } = hunt;
  const [questId, setQuestId] = useState(editing);
  const quest = quests.find(({ id }) => id === questId);
  const form = useUnlockForm(hunt, questId, editing === undefined ? undefined : unlocks[editing]);
  const choices = quests.filter(({ id }) => id === editing || !unlocks[id]);
  const { unlock } = form;

  return (
    <HostScreen top={<BackButton onClick={onBack}>The teams</BackButton>}>
      <Band title="Task override" text={`Only for ${teamName}`} color="header" />
      <div className={styles.form}>
        <div>
          <SelectField
            label="Task"
            options={[
              { value: "", label: "Choose a task" },
              ...choices.map(({ id, title }) => ({ value: id, label: title })),
            ]}
            value={quest?.id ?? ""}
            onChange={setQuestId}
          />
          {quest && <p className={styles.normal}>Normally opens {describeUnlock(quest.unlock, quests)}.</p>}
        </div>
        {quest && <Rule form={form} />}
        <div className={styles.actions}>
          <Button
            primary
            onDark
            disabled={!quest || !unlock}
            onClick={() => quest && unlock && onSave(quest.id, unlock)}
          >
            Save
          </Button>
          {editing !== undefined && (
            <Button quiet onClick={() => onRemove(editing)}>
              Remove this override
            </Button>
          )}
        </div>
      </div>
    </HostScreen>
  );
}

function Rule({ form }: { form: UnlockForm }) {
  return (
    <>
      <ChoiceList
        label="Opens"
        options={[
          { value: "atStart", label: "At the start" },
          { value: "afterGameStart", label: "Some minutes after the start" },
          { value: "afterQuests", label: "After other tasks" },
        ]}
        value={form.type}
        onChange={(type) => form.setType(type as QuestUnlockDto["type"])}
      />
      {form.type === "afterGameStart" && (
        <Stepper
          label="Minutes after the start"
          value={String(form.minutes)}
          lessLabel="Fewer minutes"
          moreLabel="More minutes"
          atMin={form.minutes <= form.minuteStep}
          atMax={form.minutes >= form.maxMinutes}
          onLess={() => form.setMinutes(form.minutes - form.minuteStep)}
          onMore={() => form.setMinutes(form.minutes + form.minuteStep)}
        />
      )}
      {form.type === "afterQuests" && (
        <MultiChoiceList
          label="Which tasks?"
          options={form.others.map(({ id, title }) => ({ value: id, label: title }))}
          values={form.questIds}
          onChange={form.setQuestIds}
        />
      )}
      {form.type === "afterQuests" && form.questIds.length > 1 && (
        <Stepper
          label="How many must be done?"
          value={`${form.count} of ${form.questIds.length}`}
          lessLabel="Fewer tasks"
          moreLabel="More tasks"
          atMin={form.count <= 1}
          atMax={form.count >= form.questIds.length}
          onLess={() => form.setCount(form.count - 1)}
          onMore={() => form.setCount(form.count + 1)}
        />
      )}
    </>
  );
}
