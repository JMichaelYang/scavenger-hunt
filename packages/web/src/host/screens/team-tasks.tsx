import type { GameOverviewDto, QuestOverviewDto, SubmissionDto, TeamOverviewDto } from "@scavenger-hunt/sdk";
import type { ReactNode } from "react";
import { Button } from "../../components/button";
import { GroupHeading } from "../../components/group-heading";
import { useQuestType } from "../../theme/use-theme";
import { CopyButton } from "../components/copy-button";
import { nameAnswer } from "../state/describe-event";
import { findFinish } from "../state/find-finish";
import { toTeamLink } from "../state/to-team-link";
import { useAction } from "../state/use-action";
import type { HostGame } from "../state/use-host-game";
import { useOpenAnswer } from "../state/use-open-answer";
import styles from "./team-tasks.module.css";

type TeamTasksProps = { game: HostGame; overview: GameOverviewDto; team: TeamOverviewDto };

export function TeamTasks({ game, overview, team }: TeamTasksProps) {
  const types = [...new Set(overview.quests.map(({ type }) => type))];

  return (
    <>
      {types.map((type) => (
        <TaskGroup
          key={type}
          type={type}
          quests={overview.quests.filter((quest) => quest.type === type)}
          team={team}
          game={game}
        />
      ))}
      <div className={styles.actions}>
        <CopyButton link={toTeamLink(overview.id, team.id)} label="Copy team link" />
      </div>
    </>
  );
}

type TaskGroupProps = { type: string; quests: QuestOverviewDto[]; team: TeamOverviewDto; game: HostGame };

function TaskGroup({ type, quests, team, game }: TaskGroupProps) {
  const { label, color } = useQuestType(type);

  return (
    <section>
      <GroupHeading label={label} />
      {quests.map((quest) => (
        <Task key={quest.id} quest={quest} color={color} team={team} game={game} />
      ))}
    </section>
  );
}

type TaskProps = { quest: QuestOverviewDto; color: string; team: TeamOverviewDto; game: HostGame };

function Task({ quest, color, team, game }: TaskProps) {
  const { id: questId, title, points } = quest;
  const finish = findFinish(team, questId);
  if (finish) {
    return (
      <SentRow sent={finish}>
        <Words title={title} note={describeFinish(finish)} />
        <p className={styles.points}>+{points}</p>
      </SentRow>
    );
  }

  const isOpen = team.progress.openQuests.some(({ id }) => id === questId);
  if (isOpen) {
    const latest = team.progress.submissions.findLast((sent) => sent.questId === questId);
    return (
      <SentRow sent={latest} color={color}>
        <Words title={title} note={describeOpen(latest)} />
      </SentRow>
    );
  }

  return (
    <div className={styles.row}>
      <Words title={title} note="Not open yet" />
      {game.stage === "running" && (
        <OpenNow title={title} openQuest={() => game.openQuest({ teamId: team.id, questId })} />
      )}
    </div>
  );
}

type SentRowProps = { sent?: SubmissionDto; color?: string; children: ReactNode };

function SentRow({ sent, color, children }: SentRowProps) {
  const openAnswer = useOpenAnswer();
  const look = { className: color ? styles.open : styles.row, style: { background: color } };

  if (sent?.answer.type !== "media") return <div {...look}>{children}</div>;
  return (
    <button type="button" {...look} onClick={() => openAnswer(sent.id)}>
      {children}
    </button>
  );
}

function Words({ title, note }: { title: string; note: string }) {
  return (
    <div className={styles.words}>
      <h3 className={styles.title}>{title}</h3>
      <p className={styles.note}>{note}</p>
    </div>
  );
}

type OpenNowProps = { title: string; openQuest: () => ReturnType<HostGame["openQuest"]> };

function OpenNow({ title, openQuest }: OpenNowProps) {
  const { busy, problem, run } = useAction();

  return (
    <>
      <div className={styles.openNow}>
        <Button disabled={busy} aria-label={`Open now: ${title}`} onClick={() => run(openQuest)}>
          Open now
        </Button>
      </div>
      {problem && (
        <p role="alert" className={styles.problem}>
          {problem}
        </p>
      )}
    </>
  );
}

function describeFinish({ answer }: SubmissionDto): string {
  return answer.type === "text" ? `Done. “${answer.text}”` : "Done. See what they sent";
}

function describeOpen(latest: SubmissionDto | undefined): string {
  if (!latest) return "Open, nothing sent yet";
  const { answer } = latest;
  return answer.type === "text" ? `Open. Last guess “${answer.text}”` : `You turned down their ${nameAnswer(answer)}`;
}
