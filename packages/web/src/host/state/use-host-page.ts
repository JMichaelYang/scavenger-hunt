import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";

export type HostPage =
  | { name: "games" }
  | { name: "newGame" }
  | { name: "newTeams" }
  | { name: "taskOverride"; teamIndex: number; questId?: string }
  | { name: "game"; gameId: string }
  | { name: "team"; gameId: string; teamId: string }
  | { name: "answer"; gameId: string; teamId: string; submissionId: string };

type HistoryEntry = { depth?: number; scroll?: number };

export function useHostPage() {
  const [page, setPage] = useState(readPage);
  const goingBack = useRef(false);
  const replacement = useRef<HostPage>(undefined);

  const show = useCallback((next: HostPage, scroll = 0) => {
    flushSync(() => setPage(next));
    window.scrollTo(0, scroll);
  }, []);

  useEffect(() => {
    function showEntry() {
      goingBack.current = false;
      if (replacement.current) {
        putAboveGames(replacement.current);
        replacement.current = undefined;
        return;
      }
      show(readPage(), readEntry().scroll);
    }

    history.scrollRestoration = "manual";
    window.addEventListener("popstate", showEntry);
    return () => window.removeEventListener("popstate", showEntry);
  }, [show]);

  const open = useCallback(
    (next: HostPage) => {
      history.replaceState({ ...readEntry(), scroll: window.scrollY } satisfies HistoryEntry, "");
      history.pushState({ depth: getDepth() + 1 } satisfies HistoryEntry, "", toPath(next));
      show(next);
    },
    [show],
  );

  const goBack = useCallback(() => {
    if (goingBack.current) return;
    if (getDepth() > 0) {
      goingBack.current = true;
      history.back();
      return;
    }
    const above = getPageAbove(readPage());
    history.replaceState(null, "", toPath(above));
    show(above);
  }, [show]);

  const replaceAll = useCallback(
    (next: HostPage) => {
      const depth = getDepth();
      show(next);
      if (depth === 0) return putAboveGames(next);
      replacement.current = next;
      goingBack.current = true;
      history.go(-depth);
    },
    [show],
  );

  return { page, open, goBack, replaceAll };
}

function putAboveGames(page: HostPage): void {
  if (readPage().name === "games") history.pushState({ depth: 1 } satisfies HistoryEntry, "", toPath(page));
  else history.replaceState(null, "", toPath(page));
}

function readPage(): HostPage {
  const [, , section, ...ids] = location.pathname.split("/");
  if (section === "new") return readNewGamePage(ids);
  if (section !== "games") return { name: "games" };

  const [gameId, teamId, submissionId] = ids.map(decodeId);
  if (!gameId) return { name: "games" };
  if (!teamId) return { name: "game", gameId };
  return submissionId ? { name: "answer", gameId, teamId, submissionId } : { name: "team", gameId, teamId };
}

function readNewGamePage([section, position, questId]: string[]): HostPage {
  if (section !== "teams") return { name: "newGame" };
  if (!position) return { name: "newTeams" };
  return { name: "taskOverride", teamIndex: Number(position) - 1, questId: questId ? decodeId(questId) : undefined };
}

function toPath(page: HostPage): string {
  switch (page.name) {
    case "games":
      return "/host";
    case "newGame":
      return "/host/new";
    case "newTeams":
      return "/host/new/teams";
    case "taskOverride": {
      const path = `/host/new/teams/${page.teamIndex + 1}`;
      return page.questId === undefined ? path : `${path}/${encodeURIComponent(page.questId)}`;
    }
    case "game":
      return `/host/games/${encodeURIComponent(page.gameId)}`;
    case "team":
      return `/host/games/${encodeURIComponent(page.gameId)}/${encodeURIComponent(page.teamId)}`;
    case "answer":
      return `${toPath(getPageAbove(page))}/${encodeURIComponent(page.submissionId)}`;
  }
}

function getPageAbove(page: HostPage): HostPage {
  if (page.name === "newTeams") return { name: "newGame" };
  if (page.name === "taskOverride") return { name: "newTeams" };
  if (page.name === "answer") return { name: "team", gameId: page.gameId, teamId: page.teamId };
  return page.name === "team" ? { name: "game", gameId: page.gameId } : { name: "games" };
}

function decodeId(id: string): string | undefined {
  try {
    return decodeURIComponent(id);
  } catch {
    return undefined;
  }
}

function getDepth(): number {
  return readEntry().depth ?? 0;
}

function readEntry(): HistoryEntry {
  return (history.state as HistoryEntry | null) ?? {};
}
