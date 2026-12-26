import type { PlayerDto, QuestSummaryDto } from "@scavenger-hunt/sdk";
import { useState } from "react";
import { BackButton } from "../../components/back-button";
import { Band } from "../../components/band";
import { Button } from "../../components/button";
import { LinkButton } from "../../components/link-button";
import { DraftTeam } from "../components/draft-team";
import { HostScreen } from "../components/host-screen";
import { MovePlayerSheet } from "../components/move-player-sheet";
import { toGameId } from "../state/to-game-id";
import { useCreateGame } from "../state/use-create-game";
import type { DraftGame, DraftGameState } from "../state/use-draft-game";
import { useTeamDraw } from "../state/use-team-draw";
import styles from "./draft-teams.module.css";

type DraftTeamsProps = {
  hostKey: string;
  forgetKey: () => void;
  draftGame: DraftGameState;
  quests?: QuestSummaryDto[];
  refreshGames: () => Promise<void>;
  onOverride: (teamIndex: number, questId?: string) => void;
  onCreated: (gameId: string) => void;
  onBack: () => void;
};

export function DraftTeams({
  hostKey,
  forgetKey,
  draftGame,
  quests,
  refreshGames,
  onOverride,
  onCreated,
  onBack,
}: DraftTeamsProps) {
  const { draft, fillTeams, renameTeam, movePlayer } = draftGame;
  const [moving, setMoving] = useState<PlayerDto>();
  const { draw, drawing, problem: drawProblem } = useTeamDraw(hostKey, forgetKey, fillTeams);
  const { create, creating, problem: createProblem } = useCreateGame(hostKey, draftGame, refreshGames, onCreated);

  const busy = drawing || creating;
  const missing = findMissing(draft);

  return (
    <HostScreen
      top={
        <>
          <BackButton onClick={onBack}>New game</BackButton>
          <div inert={busy}>
            <LinkButton onClick={() => draw(draft)}>{drawing ? "Shuffling…" : "Shuffle again"}</LinkButton>
          </div>
        </>
      }
    >
      <Band title="The teams" text="Tap a player to move them." color="header" />
      <div className={styles.form} inert={busy}>
        {drawProblem && <p role="alert">{drawProblem}</p>}
        <ul className={styles.teams}>
          {draft.teams.map((team, index) => (
            <DraftTeam
              key={index}
              team={team}
              quests={quests}
              onRename={(name) => renameTeam(index, name)}
              onPick={setMoving}
              onOverride={(questId) => onOverride(index, questId)}
            />
          ))}
        </ul>
        {missing && <p role="status">{missing}</p>}
        {createProblem && <p role="alert">{createProblem}</p>}
        <Button primary onDark disabled={missing !== undefined || busy} onClick={create}>
          {creating ? "Creating game…" : "Create game"}
        </Button>
      </div>
      {moving && (
        <MovePlayerSheet
          player={moving}
          teams={draft.teams}
          onMove={(teamIndex) => {
            movePlayer(moving, teamIndex);
            setMoving(undefined);
          }}
          onClose={() => setMoving(undefined)}
        />
      )}
    </HostScreen>
  );
}

function findMissing({ huntId, name, teams }: DraftGame): string | undefined {
  if (huntId === undefined || toGameId(name) === "") return "Go back to pick a hunt and name the game.";

  const names = teams.map((team) => team.name.trim());
  if (names.includes("")) return "Give every team a name.";

  const empty = teams.findIndex((team) => team.players.length === 0);
  if (empty >= 0) return `Move at least one player to ${names[empty]}.`;

  const lowerCase = names.map((teamName) => teamName.toLowerCase());
  const repeated = names.find((_, index) => lowerCase.indexOf(lowerCase[index] ?? "") !== index);
  return repeated && `Two teams are called ${repeated}. Change one of them.`;
}
