import type { Api } from "@scavenger-hunt/server";
import { hc } from "hono/client";
import { recordServerTime } from "./server-time";

const TIMEOUT_MS = 20_000;

export const client = hc<Api>("/", { fetch: send });

export class HttpError extends Error {
  constructor(readonly status: number) {
    super(`The server answered with status ${status}`);
  }
}

export async function send(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const sentAt = Date.now();
  const response = await fetch(input, { ...init, signal: AbortSignal.timeout(TIMEOUT_MS) });
  recordServerTime(response, sentAt);
  if (!response.ok) throw new HttpError(response.status);
  return response;
}
