import type { Sdk } from "@scavenger-hunt/sdk";
import { createMiddleware } from "hono/factory";
import { createServerSdk } from "../di/create-server-sdk";
import type { Env } from "../di/env";

export const attachSdk = createMiddleware<{ Bindings: Env; Variables: { sdk: Sdk } }>(async (context, next) => {
  context.set("sdk", createServerSdk(context.env));
  await next();
});
