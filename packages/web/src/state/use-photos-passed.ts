import type { SubmissionDto } from "@scavenger-hunt/sdk";
import { useState } from "react";
import type { Batch } from "./uploads";

export function usePhotosPassed(taskId: string, submissions: SubmissionDto[], batches: Batch[]): boolean {
  const sent = batches.filter((batch) => batch.taskId === taskId && batch.status === "sent");
  const [settledIds, setSettledIds] = useState(() => sent.map(({ requestId }) => requestId));

  const accepted = submissions.find(({ questId, status }) => questId === taskId && status === "accepted");
  const fresh = sent.filter(({ requestId }) => !settledIds.includes(requestId));
  const extra = accepted ? fresh.filter(({ requestId }) => requestId !== accepted.id) : [];
  if (extra.length > 0) setSettledIds([...settledIds, ...extra.map(({ requestId }) => requestId)]);

  return fresh.some((batch) => batch.passed && !extra.includes(batch));
}
