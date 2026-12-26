import { useEffect, useRef } from "react";
import * as api from "../api/game";
import type { NewTeam } from "../api/game";
import { toGameId } from "./to-game-id";
import { useAction } from "./use-action";
import type { DraftGame } from "./use-draft-game";

export function useCreateGame(
  hostKey: string,
  refreshGames: () => Promise<void>,
  onCreated: (gameId: string) => void,
) {
  const { busy, problem, run } = useAction();
  const onScreen = useRef(false);

  useEffect(() => {
    onScreen.current = true;
    return () => {
      onScreen.current = false;
    };
  }, []);

  async function create({ huntId = "", name, teams }: DraftGame) {
    const gameId = toGameId(name);
    const game = { huntId, teams: teams.map(toNewTeam) };

    const created = await run(async () => {
      const result = await api.createGame(hostKey, gameId, game);
      if (result.ok || result.reason !== "gameAlreadyExists") return result;
      return (await isSaved(hostKey, gameId, game)) ? { ok: true } : result;
    });
    void refreshGames();
    if (created && onScreen.current) onCreated(gameId);
  }

  return { create, creating: busy, problem };
}

async function isSaved(hostKey: string, gameId: string, { huntId, teams }: { huntId: string; teams: NewTeam[] }) {
  const result = await api.getOverview(hostKey, gameId);
  return result.ok && result.value.huntId === huntId && describeTeams(result.value.teams) === describeTeams(teams);
}

function describeTeams(teams: Pick<NewTeam, "name" | "players">[]): string {
  return JSON.stringify(teams.map(({ name, players }) => [name, players.map((player) => [player.id, player.name])]));
}

function toNewTeam({ name, players, unlocks }: DraftGame["teams"][number]): NewTeam {
  return { name: name.trim(), players, unlocks: Object.keys(unlocks).length > 0 ? unlocks : undefined };
}
