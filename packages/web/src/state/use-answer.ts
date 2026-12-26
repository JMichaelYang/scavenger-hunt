import type { SubmissionDto, SubmissionStatusDto } from "@scavenger-hunt/sdk";
import { useState } from "react";
import { describeFailure, REFUSALS } from "./messages";
import type { Game } from "./use-game";

type Attempt = { requestId: string; text: string; status?: SubmissionStatusDto };

export function useAnswer(
  taskId: string,
  submissions: SubmissionDto[],
  submitAnswer: Game["submitAnswer"],
) {
  const [text, setText] = useState("");
  const [attempt, setAttempt] = useState<Attempt>();
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState<string>();

  const accepted = submissions.find(({ questId, status }) => questId === taskId && status === "accepted");
  const status = submissions.find(({ id }) => id === attempt?.requestId)?.status ?? attempt?.status;
  const passed = accepted ? accepted.id === attempt?.requestId : status === "accepted";

  function change(value: string) {
    setText(value);
    setProblem(undefined);
  }

  async function send() {
    const isRetry = attempt?.text === text && status === undefined;
    const current = isRetry ? attempt : { requestId: crypto.randomUUID(), text };
    setAttempt(current);
    setProblem(undefined);
    setSending(true);
    try {
      const { requestId } = current;
      const result = await submitAnswer({ requestId, questId: taskId, answer: { type: "text", text } });
      if (result.ok) setAttempt({ ...current, status: result.value.status });
      else setProblem(REFUSALS[result.reason]);
    } catch (error) {
      setProblem(describeFailure(error));
    }
    setSending(false);
  }

  return {
    accepted: accepted?.answer,
    passed,
    field: {
      value: text,
      wrong: status === "incorrect" && attempt?.text === text,
      problem: status === undefined ? problem : undefined,
      sending,
      onChange: change,
      onSubmit: send,
    },
  };
}
