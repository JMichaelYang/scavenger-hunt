import type { Sdk } from "@scavenger-hunt/sdk";
import { Hono } from "hono";
import {
  changeGameEndBody,
  createGameBody,
  drawTeamsBody,
  openQuestBody,
  setSubmissionStatusBody,
  startGameBody,
} from "../schema/host";
import { jsonBody } from "./json-body";

export const hostRoutes = new Hono<{ Variables: { sdk: Sdk } }>()
  .basePath("/host")
  .post("/team-draws", jsonBody(drawTeamsBody), (context) =>
    context.json(context.var.sdk.host({ gameId: "team-draw" }).drawTeams(context.req.valid("json"))),
  )
  .get("/hunts", async (context) => context.json(await context.var.sdk.listHunts()))
  .get("/games", async (context) => context.json(await context.var.sdk.listGames()))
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
  .delete("/games/:gameId", async (context) =>
    context.json(await context.var.sdk.host(context.req.param()).deleteGame()),
  )
  .post("/games/:gameId/start", jsonBody(startGameBody), async (context) =>
    context.json(await context.var.sdk.host(context.req.param()).startGame(context.req.valid("json"))),
  )
  .post("/games/:gameId/end", jsonBody(changeGameEndBody), async (context) =>
    context.json(await context.var.sdk.host(context.req.param()).changeGameEnd(context.req.valid("json"))),
  )
  .post("/games/:gameId/quests", jsonBody(openQuestBody), async (context) =>
    context.json(await context.var.sdk.host(context.req.param()).openQuest(context.req.valid("json"))),
  )
  .post("/games/:gameId/submission-statuses", jsonBody(setSubmissionStatusBody), async (context) =>
    context.json(await context.var.sdk.host(context.req.param()).setSubmissionStatus(context.req.valid("json"))),
  )
  .get("/games/:gameId/media/:teamId/:mediaId", async (context) => {
    const { gameId, ...media } = context.req.param();
    return context.json(await context.var.sdk.host({ gameId }).getMediaUrl(media));
  });
