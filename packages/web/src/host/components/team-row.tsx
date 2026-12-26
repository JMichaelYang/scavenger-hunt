import type { GameOverviewDto, QuestOverviewDto, TeamOverviewDto } from "@scavenger-hunt/sdk";
import { getStage } from "../../state/use-clock";
import { useQuestType } from "../../theme/use-theme";
import { describeEvent } from "../state/describe-event";
import { findFinish } from "../state/find-finish";
import { formatAge } from "./format-age";
import styles from "./team-row.module.css";

const QUIET_MINUTES = 25;

type BlockState = "done" | "open" | "closed";

type TeamRowProps = {
  team: TeamOverviewDto;
  overview: GameOverviewDto;
  newCount: number;
  now: number;
  onClick: () => void;
};

export function TeamRow({ team, overview, newCount, now, onClick }: TeamRowProps) {
  const latest = team.feed[0];
  const warning = getStage(overview, now) === "running" ? describeQuiet(team, overview, now) : undefined;
  const blocks = overview.quests.map((quest) => ({ quest, state: getBlockState(team, quest.id) }));
  const count = (wanted: BlockState) => blocks.filter(({ state }) => state === wanted).length;

  return (
    <button type="button" className={styles.row} onClick={onClick}>
      <span className={styles.top}>
        <span className={styles.name}>
          {team.name} {newCount > 0 && <span className={styles.badge}>{newCount} new</span>}
        </span>
        <span className={styles.score}>{team.progress.score}</span>
      </span>
      <span className={styles.summary}>
        {count("done")} of {blocks.length} tasks done, {count("open")} open.
      </span>
      <span className={styles.blocks} aria-hidden>
        {blocks.map(({ quest, state }) => (
          <Block key={quest.id} quest={quest} state={state} />
        ))}
      </span>
      {latest && (
        <span className={styles.note}>
          {describeEvent(latest, team, overview).text}, {formatAge(latest.at, now)}
        </span>
      )}
      {warning && <span className={styles.warning}>{warning}</span>}
    </button>
  );
}

function Block({ quest, state }: { quest: QuestOverviewDto; state: BlockState }) {
  const { color } = useQuestType(quest.type);
  return <span className={styles[state]} style={state === "done" ? { background: color } : undefined} />;
}

function getBlockState(team: TeamOverviewDto, questId: string): BlockState {
  if (findFinish(team, questId)) return "done";
  return team.progress.openQuests.some(({ id }) => id === questId) ? "open" : "closed";
}

function describeQuiet(team: TeamOverviewDto, overview: GameOverviewDto, now: number): string | undefined {
  const finishes = overview.quests.flatMap(({ id }) => findFinish(team, id)?.submittedAt ?? []);
  if (finishes.length === overview.quests.length) return undefined;
  const minutes = Math.floor((now - Math.max(overview.startsAt ?? now, ...finishes)) / 60_000);
  if (minutes < QUIET_MINUTES) return undefined;
  return finishes.length === 0 ? "No task done yet" : `No task done for ${minutes} min`;
}
