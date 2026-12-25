import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parseEnv } from "node:util";
import { hc } from "hono/client";
import { createTestHarness } from "wrangler";
import type { Api } from "../../../src";

export interface LocalServer {
  origin: string;
  client: ReturnType<typeof hc<Api>>;
  hostClient: ReturnType<typeof hc<Api>>;
  stop: () => Promise<void>;
}

const root = fileURLToPath(new URL("../../../", import.meta.url));
const secrets = parseEnv(readFileSync(`${root}.dev.vars.example`, "utf8")) as Record<string, string>;

export async function startLocalServer(): Promise<LocalServer> {
  const harness = createTestHarness(toOptions(secrets));
  const { url } = await harness.listen();
  const bucketPath = new URL(secrets.R2_BUCKET_URL ?? "").pathname;
  await harness.update(toOptions({ ...secrets, R2_BUCKET_URL: new URL(bucketPath, url).href }));
  await harness.getWorker().applyD1Migrations("DATABASE");

  return {
    origin: url.origin,
    client: hc<Api>(url.origin),
    hostClient: hc<Api>(url.origin, { headers: { Authorization: `Bearer ${secrets.HOST_KEY}` } }),
    stop: () => harness.close(),
  };
}

function toOptions(workerSecrets: Record<string, string>) {
  return { root, workers: [{ configPath: "wrangler.jsonc", secrets: workerSecrets }] };
}
