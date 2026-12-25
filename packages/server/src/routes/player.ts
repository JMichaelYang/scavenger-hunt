import type { Sdk } from "@scavenger-hunt/sdk";
import { Hono } from "hono";
import { buyHintBody, startUploadBody, submitAnswerBody } from "../schema/player";
import { jsonBody } from "./json-body";

export const playerRoutes = new Hono<{ Variables: { sdk: Sdk } }>()
  .basePath("/games/:gameId/teams/:teamId")
  .get("/", async (context) => context.json(await context.var.sdk.getTeam(context.req.param())))
  .get("/players/:playerId/progress", async (context) =>
    context.json(await context.var.sdk.player(context.req.param()).getProgress()),
  )
  .get("/players/:playerId/gallery", async (context) =>
    context.json(await context.var.sdk.player(context.req.param()).getGallery()),
  )
  .get("/players/:playerId/standings", async (context) =>
    context.json(await context.var.sdk.player(context.req.param()).getStandings()),
  )
  .get("/players/:playerId/media/:ownerTeamId/:mediaId", async (context) => {
    const { ownerTeamId, mediaId, ...ids } = context.req.param();
    return context.json(await context.var.sdk.player(ids).getMediaUrl({ teamId: ownerTeamId, mediaId }));
  })
  .post("/players/:playerId/answers", jsonBody(submitAnswerBody), async (context) =>
    context.json(await context.var.sdk.player(context.req.param()).submitAnswer(context.req.valid("json"))),
  )
  .post("/players/:playerId/hints", jsonBody(buyHintBody), async (context) =>
    context.json(await context.var.sdk.player(context.req.param()).buyHint(context.req.valid("json"))),
  )
  .post("/players/:playerId/uploads", jsonBody(startUploadBody), async (context) =>
    context.json(await context.var.sdk.player(context.req.param()).startUpload(context.req.valid("json"))),
  );
