import type { D1Database } from "@cloudflare/workers-types";

export interface Env {
  DATABASE: D1Database;
  HOST_KEY: string;
  R2_BUCKET_URL: string;
  R2_ACCESS_KEY_ID: string;
  R2_SECRET_ACCESS_KEY: string;
}
