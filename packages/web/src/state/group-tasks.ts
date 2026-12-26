import type { Theme } from "@scavenger-hunt/hunts/themes";
import type { OpenQuestDto, TeamProgressDto } from "@scavenger-hunt/sdk";

export type Task = OpenQuestDto & { done: boolean };
export type TaskGroup = { label: string; tasks: Task[]; doneCount: number };

export function groupTasks({ openQuests, submissions }: TeamProgressDto, theme: Theme): TaskGroup[] {
  const { questTypes, fallbackQuestType } = theme;
  const doneIds = new Set(submissions.filter(({ status }) => status === "accepted").map(({ questId }) => questId));
  const tasks = openQuests.map((quest) => ({ ...quest, done: doneIds.has(quest.id) }));

  const groups = Object.entries(questTypes).map(([type, { label }]) =>
    toGroup(label, tasks.filter((task) => task.type === type)),
  );
  const others = tasks.filter(({ type }) => !questTypes[type]);
  return [...groups, toGroup(fallbackQuestType.label, others)].filter((group) => group.tasks.length > 0);
}

function toGroup(label: string, tasks: Task[]): TaskGroup {
  const done = tasks.filter((task) => task.done);
  const left = tasks.filter((task) => !task.done);
  return { label, tasks: [...left, ...done], doneCount: done.length };
}
