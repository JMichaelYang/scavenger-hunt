import type { Api } from "@scavenger-hunt/server";
import { hc } from "hono/client";
import { HttpError, send } from "../../api/client";

export function createHostClient(hostKey: string) {
  return hc<Api>("/", { fetch: send, headers: createHeaders(hostKey) }).api.host;
}

export function createHeaders(hostKey: string) {
  return { Authorization: `Bearer ${hostKey}` };
}

export function isKeyRefused(error: unknown): boolean {
  return error instanceof HttpError && error.status === 401;
}
