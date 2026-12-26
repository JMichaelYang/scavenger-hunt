import type { GameOverviewDto, GameSummaryDto, TeamEventDto, TeamOverviewDto } from "@scavenger-hunt/sdk";
import { useCallback, useEffect, useState } from "react";

const KEY_PREFIX = "seen-events:";
const NEVER_NEW: TeamEventDto["type"][] = ["gameStarted", "statusChanged", "questOpenedByHost"];

type SeenIds = Record<string, string[]>;

export type SeenEvents = ReturnType<typeof useSeenEvents>;

export function useSeenEvents(gameId: string, openTeamId: string | undefined) {
  const [saved, setSaved] = useState(() => read(gameId));
  const [visit, setVisit] = useState({ openTeamId, seen: saved });
  if (visit.openTeamId !== openTeamId) setVisit({ openTeamId, seen: saved });

  const markShown = useCallback(
    ({ id: teamId, feed }: TeamOverviewDto) => {
      const ids = feed.map(({ id }) => id);
      setSaved((current) => add(current, teamId, ids));
      write(gameId, add(read(gameId), teamId, ids));
    },
    [gameId],
  );

  function split({ id: teamId, feed }: TeamOverviewDto, { startsAt }: GameOverviewDto) {
    const seenIds = new Set(visit.seen[teamId]);
    const isNew = ({ id, type, at }: TeamEventDto) => {
      const openedAtStart = type === "questsOpened" && at === startsAt;
      return !seenIds.has(id) && !NEVER_NEW.includes(type) && !openedAtStart;
    };
    return { fresh: feed.filter(isNew), seen: feed.filter((event) => !isNew(event)) };
  }

  return { split, markShown };
}

export function useForgetDeletedGames(games: GameSummaryDto[] | undefined): void {
  useEffect(() => {
    if (games) forgetOthers(new Set(games.map(({ id }) => KEY_PREFIX + id)));
  }, [games]);
}

function add(seen: SeenIds, teamId: string, ids: string[]): SeenIds {
  const before = seen[teamId] ?? [];
  const all = new Set([...before, ...ids]);
  return all.size === before.length ? seen : { ...seen, [teamId]: [...all] };
}

function read(gameId: string): SeenIds {
  try {
    return JSON.parse(localStorage.getItem(KEY_PREFIX + gameId) ?? "{}");
  } catch {
    return {};
  }
}

function write(gameId: string, seen: SeenIds): void {
  try {
    localStorage.setItem(KEY_PREFIX + gameId, JSON.stringify(seen));
  } catch (error) {
    console.warn("This phone can’t remember what you’ve seen", error);
  }
}

function forgetOthers(keptKeys: Set<string>): void {
  try {
    for (const key of Object.keys(localStorage)) {
      if (key.startsWith(KEY_PREFIX) && !keptKeys.has(key)) localStorage.removeItem(key);
    }
  } catch (error) {
    console.warn("This phone can’t forget deleted games", error);
  }
}
