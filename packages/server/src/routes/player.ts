import type { Sdk } from "@scavenger-hunt/sdk";
import { Hono } from "hono";

export const playerRoutes = new Hono<{ Variables: { sdk: Sdk } }>()
  .basePath("/games/:gameId/teams/:teamId")
  .get("/", async (context) => context.json(await context.var.sdk.getTeam(context.req.param())));
