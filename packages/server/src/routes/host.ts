import type { Sdk } from "@scavenger-hunt/sdk";
import { Hono } from "hono";
import { createGameBody, drawTeamsBody, startGameBody } from "../schema/host";
import { jsonBody } from "./json-body";

export const hostRoutes = new Hono<{ Variables: { sdk: Sdk } }>()
  .basePath("/host")
  .post("/team-draws", jsonBody(drawTeamsBody), (context) =>
    context.json(context.var.sdk.host({ gameId: "team-draw" }).drawTeams(context.req.valid("json"))),
  )
  .post("/games/:gameId", jsonBody(createGameBody), async (context) => {
    const { huntId, teams: newTeams } = context.req.valid("json");
    const teams = newTeams.map((team) => ({ ...team, id: crypto.randomUUID() }));
    const result = await context.var.sdk.host(context.req.param()).createGame({ huntId, teams });
    if (!result.ok) return context.json(result);
    return context.json({ ok: true as const, value: { teams: teams.map(({ id, name }) => ({ id, name })) } });
  })
  .get("/games/:gameId", async (context) =>
    context.json(await context.var.sdk.host(context.req.param()).getGameOverview()),
  )
  .post("/games/:gameId/start", jsonBody(startGameBody), async (context) =>
    context.json(await context.var.sdk.host(context.req.param()).startGame(context.req.valid("json"))),
  );
