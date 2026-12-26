import type { TeamDetailsDto } from "@scavenger-hunt/sdk";
import { useSyncExternalStore } from "react";
import { serverNow } from "../api/server-time";

export type Stage = "before" | "running" | "over";

export function useSecondsLeft(until: number): number {
  return useSyncExternalStore(everySecond, () => Math.max(0, Math.ceil((until - serverNow()) / 1000)));
}

export function useStage(team: TeamDetailsDto | undefined): Stage | undefined {
  return useSyncExternalStore(everySecond, () => team && getStage(team));
}

function getStage({ startsAt, endsAt }: TeamDetailsDto): Stage {
  const now = serverNow();
  if (startsAt === undefined || now < startsAt) return "before";
  return endsAt !== undefined && now >= endsAt ? "over" : "running";
}

function everySecond(onTick: () => void): () => void {
  const timer = setInterval(onTick, 1000);
  return () => clearInterval(timer);
}
