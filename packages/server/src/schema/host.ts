import type { HostClient, PlayerDto, QuestUnlockDto, TeamSetupDto } from "@scavenger-hunt/sdk";
import { z } from "zod";

const player = z.strictObject({ id: z.string(), name: z.string() }) satisfies z.ZodType<PlayerDto>;

const questUnlock = z.discriminatedUnion("type", [
  z.strictObject({ type: z.literal("atStart") }),
  z.strictObject({ type: z.literal("afterGameStart"), durationMs: z.number() }),
  z.strictObject({ type: z.literal("afterQuests"), questIds: z.array(z.string()), count: z.number().optional() }),
]) satisfies z.ZodType<QuestUnlockDto>;

const newTeam = z.strictObject({
  name: z.string(),
  players: z.array(player),
  unlocks: z.record(z.string(), questUnlock).optional(),
}) satisfies z.ZodType<Omit<TeamSetupDto, "id">>;

export const drawTeamsBody = z.strictObject({
  players: z.array(player),
  teamCount: z.number(),
}) satisfies z.ZodType<Parameters<HostClient["drawTeams"]>[0]>;

export const createGameBody = z.strictObject({
  huntId: z.string(),
  teams: z.array(newTeam),
}) satisfies z.ZodType<{ huntId: string; teams: Omit<TeamSetupDto, "id">[] }>;

export const startGameBody = z.strictObject({
  startsAt: z.number().optional(),
}) satisfies z.ZodType<Parameters<HostClient["startGame"]>[0]>;

export const changeGameEndBody = z.strictObject({
  endsAt: z.number().optional(),
}) satisfies z.ZodType<Parameters<HostClient["changeGameEnd"]>[0]>;

export const openQuestBody = z.strictObject({
  requestId: z.string(),
  teamId: z.string(),
  questId: z.string(),
}) satisfies z.ZodType<Parameters<HostClient["openQuest"]>[0]>;

export const setSubmissionStatusBody = z.strictObject({
  requestId: z.string(),
  submissionId: z.string(),
  status: z.enum(["accepted", "disqualified"]),
}) satisfies z.ZodType<Parameters<HostClient["setSubmissionStatus"]>[0]>;
