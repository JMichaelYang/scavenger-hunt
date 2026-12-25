import { hunts } from "@scavenger-hunt/hunts";
import { createSdk } from "@scavenger-hunt/sdk";
import type { Sdk } from "@scavenger-hunt/sdk";
import type { Env } from "./env";

export function createServerSdk(env: Env): Sdk {
  return createSdk({
    hunts,
    database: env.DATABASE,
    fileStorage: {
      bucketUrl: env.R2_BUCKET_URL,
      accessKeyId: env.R2_ACCESS_KEY_ID,
      secretAccessKey: env.R2_SECRET_ACCESS_KEY,
    },
  });
}
