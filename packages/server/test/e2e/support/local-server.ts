import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parseEnv } from "node:util";
import { createTestServer } from "@cloudflare/test-server";
import { bindings } from "cf/config";
import { hc } from "hono/client";
import type { Api } from "../../../src";

export interface LocalServer {
  origin: string;
  hostKey: string;
  client: ReturnType<typeof hc<Api>>;
  hostClient: ReturnType<typeof hc<Api>>;
  stop: () => Promise<void>;
}

const root = fileURLToPath(new URL("../../../", import.meta.url));
const secrets = parseEnv(readFileSync(`${root}.dev.vars.example`, "utf8")) as Record<string, string>;

export async function startLocalServer(): Promise<LocalServer> {
  const hostKey = secrets.HOST_KEY ?? "";
  const harness = createTestServer(toOptions(secrets));
  const { url } = await harness.listen();
  const bucketPath = new URL(secrets.R2_BUCKET_URL ?? "").pathname;
  await harness.update(toOptions({ ...secrets, R2_BUCKET_URL: new URL(bucketPath, url).href }));
  await harness.getWorker().applyD1Migrations("DATABASE", { dir: "../sdk/src/data/migrations" });

  return {
    origin: url.origin,
    hostKey,
    client: hc<Api>(url.origin),
    hostClient: hc<Api>(url.origin, { headers: { Authorization: `Bearer ${hostKey}` } }),
    stop: () => harness.close(),
  };
}

function toOptions(workerSecrets: Record<string, string>) {
  const textBindings = Object.entries(workerSecrets).map(([name, value]) => [name, bindings.text(value)]);
  const envOverrides = { ...Object.fromEntries(textBindings), DATABASE: bindings.d1() };
  return { root, workers: [{ projectDir: ".", envOverrides }] };
}
