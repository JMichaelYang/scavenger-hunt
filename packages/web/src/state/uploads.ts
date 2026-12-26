import type { MediaDto, SubmissionDto } from "@scavenger-hunt/sdk";
import { putFile } from "../api/put-file";
import { describeFailure, REFUSALS } from "./messages";
import { createTurns } from "./take-turn";
import type { Game } from "./use-game";

const MAX_AT_ONCE = 2;
const RETRY_AFTER_MS = 2000;

export interface Upload {
  mediaId: string;
  kind: MediaDto["kind"];
  file: File;
  localUrl: string;
  status: "sending" | "stored" | "failed";
  percent: number;
}

export interface Batch {
  requestId: string;
  taskId: string;
  sender: Sender;
  uploads: Upload[];
  status: "uploading" | "answering" | "failed" | "sent";
  passed: boolean;
  problem?: string;
}

type Sender = { playerId: string } & Pick<Game, "startUpload" | "submitAnswer">;

export function createUploads() {
  const listeners = new Set<() => void>();
  const takeTurn = createTurns(MAX_AT_ONCE);
  let batches: Batch[] = [];
  let stopper = new AbortController();

  function setBatches(next: Batch[]) {
    batches = next;
    for (const listener of listeners) listener();
  }

  function updateBatch(requestId: string, change: Partial<Batch>) {
    setBatches(batches.map((batch) => (batch.requestId === requestId ? { ...batch, ...change } : batch)));
  }

  function updateUpload({ requestId, uploads }: Batch, mediaId: string, change: Partial<Upload>) {
    updateBatch(requestId, {
      uploads: uploads.map((upload) => (upload.mediaId === mediaId ? { ...upload, ...change } : upload)),
    });
  }

  function find(mediaId: string) {
    const batch = batches.find(({ uploads }) => uploads.some((upload) => upload.mediaId === mediaId));
    const upload = batch?.uploads.find((candidate) => candidate.mediaId === mediaId);
    return batch && upload && { batch, upload };
  }

  function change(mediaId: string, values: Partial<Upload>) {
    const found = find(mediaId);
    if (found) updateUpload(found.batch, mediaId, values);
  }

  function showPercent(mediaId: string, percent: number) {
    const rounded = Math.round(percent);
    if (find(mediaId)?.upload.percent !== rounded) change(mediaId, { percent: rounded });
  }

  async function sendFile({ startUpload }: Sender, { mediaId, file }: Upload) {
    const { signal } = stopper;

    async function store() {
      showPercent(mediaId, 0);
      const address = await startUpload({ mediaId, contentType: file.type });
      if (!address.ok) throw new Error(`The server refused a file: ${address.reason}`);
      await putFile(address.value.url, file, { signal, onProgress: (percent) => showPercent(mediaId, percent) });
      return true;
    }

    try {
      const stored = await takeTurn(() => tryTwice(store, signal), signal);
      change(mediaId, { status: stored ? "stored" : "failed" });
    } catch (error) {
      console.warn("A file didn’t send", error);
      change(mediaId, { status: "failed" });
    }
    const batch = find(mediaId)?.batch;
    if (batch) answerWhenStored(batch);
  }

  function answerWhenStored(batch: Batch) {
    const ready = batch.status === "uploading" && batch.uploads.every(({ status }) => status === "stored");
    if (ready) void sendAnswer(batch);
  }

  async function sendAnswer({ requestId, taskId, sender, uploads }: Batch) {
    const media = uploads.map(({ mediaId, kind }) => ({ id: mediaId, kind }));
    const input = { requestId, questId: taskId, answer: { type: "media" as const, media } };
    updateBatch(requestId, { status: "answering", problem: undefined });
    try {
      const result = await tryTwice(() => sender.submitAnswer(input));
      if (result.ok) updateBatch(requestId, { status: "sent", passed: result.value.status === "accepted" });
      else updateBatch(requestId, { status: "failed", problem: REFUSALS[result.reason] });
    } catch (error) {
      updateBatch(requestId, { status: "failed", problem: describeFailure(error) });
    }
  }

  return {
    getBatches: () => batches,

    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },

    add(taskId: string, files: File[], sender: Sender) {
      const added = files.map(toUpload);
      const open = batches.find(
        (batch) =>
          batch.taskId === taskId && batch.sender.playerId === sender.playerId && batch.status === "uploading",
      );
      if (open) updateBatch(open.requestId, { uploads: [...open.uploads, ...added] });
      else {
        const requestId = crypto.randomUUID();
        setBatches([...batches, { requestId, taskId, sender, uploads: added, status: "uploading", passed: false }]);
      }
      for (const upload of added) void sendFile(sender, upload);
    },

    retryFile(mediaId: string) {
      const found = find(mediaId);
      if (found?.upload.status !== "failed") return;
      updateUpload(found.batch, mediaId, { status: "sending", percent: 0 });
      void sendFile(found.batch.sender, found.upload);
    },

    retryAnswer(requestId: string) {
      const batch = batches.find((candidate) => candidate.requestId === requestId);
      if (batch?.status === "failed") void sendAnswer(batch);
    },

    leaveOut(mediaId: string) {
      const found = find(mediaId);
      if (found?.upload.status !== "failed") return;
      URL.revokeObjectURL(found.upload.localUrl);
      const batch = { ...found.batch, uploads: found.batch.uploads.filter((upload) => upload !== found.upload) };
      if (batch.uploads.length === 0) return setBatches(batches.filter((other) => other !== found.batch));
      updateBatch(batch.requestId, batch);
      answerWhenStored(batch);
    },

    confirm(submissions: SubmissionDto[]) {
      for (const { id, status } of submissions) {
        const batch = batches.find(({ requestId }) => requestId === id);
        if (!batch || (batch.status === "sent" && batch.uploads.length === 0)) continue;
        revokeUrls(batch);
        updateBatch(id, { status: "sent", uploads: [], passed: status === "accepted" });
      }
    },

    stop() {
      stopper.abort();
      stopper = new AbortController();
    },

    discardFailed() {
      const failed = batches.filter((batch) => getSendingState([batch]) === "failed");
      failed.forEach(revokeUrls);
      setBatches(batches.filter((batch) => !failed.includes(batch)));
    },
  };
}

export function getSendingState(batches: Batch[]): "sending" | "failed" | undefined {
  const unsent = batches.filter(({ status }) => status !== "sent");
  if (unsent.length === 0) return undefined;
  const failed = unsent.some(
    ({ status, uploads }) => status === "failed" || uploads.some((upload) => upload.status === "failed"),
  );
  return failed ? "failed" : "sending";
}

function toUpload(file: File): Upload {
  return {
    mediaId: crypto.randomUUID(),
    kind: file.type.startsWith("video/") ? "video" : "photo",
    file,
    localUrl: URL.createObjectURL(file),
    status: "sending",
    percent: 0,
  };
}

function revokeUrls({ uploads }: Batch) {
  for (const { localUrl } of uploads) URL.revokeObjectURL(localUrl);
}

async function tryTwice<T>(call: () => Promise<T>, signal?: AbortSignal): Promise<T> {
  try {
    return await call();
  } catch (error) {
    if (signal?.aborted) throw error;
    console.warn("Sending failed, so trying once more", error);
    await new Promise((resolve) => setTimeout(resolve, RETRY_AFTER_MS));
    return call();
  }
}
