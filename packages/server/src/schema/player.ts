import type { AnswerDto, MediaDto, PlayerClient } from "@scavenger-hunt/sdk";
import { z } from "zod";

const media = z.strictObject({ id: z.string(), kind: z.enum(["photo", "video"]) }) satisfies z.ZodType<MediaDto>;

const answer = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("media"), media: z.array(media) }),
  z.strictObject({ type: z.literal("text"), text: z.string() }),
]) satisfies z.ZodType<AnswerDto>;

export const submitAnswerBody = z.strictObject({
  requestId: z.string(),
  questId: z.string(),
  answer,
}) satisfies z.ZodType<Parameters<PlayerClient["submitAnswer"]>[0]>;

export const buyHintBody = z.strictObject({
  requestId: z.string(),
  questId: z.string(),
  hintId: z.string(),
}) satisfies z.ZodType<Parameters<PlayerClient["buyHint"]>[0]>;

export const startUploadBody = z.strictObject({
  mediaId: z.string(),
  contentType: z.string(),
}) satisfies z.ZodType<Parameters<PlayerClient["startUpload"]>[0]>;
