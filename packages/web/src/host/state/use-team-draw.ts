import type { PlayerDto } from "@scavenger-hunt/sdk";
import { useEffect, useRef, useState } from "react";
import { describeFailure } from "../../state/messages";
import { drawTeams } from "../api/draw-teams";
import { isKeyRefused } from "../api/host-client";
import type { DraftGame } from "./use-draft-game";

export function useTeamDraw(hostKey: string, forgetKey: () => void, onDrawn: (teams: PlayerDto[][]) => void) {
  const [drawing, setDrawing] = useState(false);
  const [problem, setProblem] = useState<string>();
  const onScreen = useRef(false);

  useEffect(() => {
    onScreen.current = true;
    return () => {
      onScreen.current = false;
    };
  }, []);

  async function draw({ players, teamCount }: DraftGame) {
    setDrawing(true);
    setProblem(undefined);
    try {
      const result = await drawTeams(hostKey, { players, teamCount });
      if (!onScreen.current) return;
      if (result.ok) onDrawn(result.value);
      else setProblem("There must be at least one player for each team.");
    } catch (error) {
      if (isKeyRefused(error)) return forgetKey();
      setProblem(describeFailure(error));
    } finally {
      setDrawing(false);
    }
  }

  return { draw, drawing, problem };
}
