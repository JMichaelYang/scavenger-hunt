import type { PlayerDto } from "@scavenger-hunt/sdk";
import { Button } from "../../components/button";
import { Sheet } from "../../components/sheet";
import type { DraftTeam } from "../state/use-draft-game";

type MovePlayerSheetProps = {
  player: PlayerDto;
  teams: DraftTeam[];
  onMove: (teamIndex: number) => void;
  onClose: () => void;
};

export function MovePlayerSheet({ player, teams, onMove, onClose }: MovePlayerSheetProps) {
  const text = teams.length === 1 ? "There’s only one team. Go back to add another." : undefined;

  return (
    <Sheet title={`Move ${player.name}`} text={text} onClose={onClose}>
      {teams.map(
        (team, index) =>
          !team.players.includes(player) && (
            <Button key={index} onClick={() => onMove(index)}>
              To {team.name.trim() || `team ${index + 1}`}
            </Button>
          ),
      )}
      <Button onClick={onClose}>Cancel</Button>
    </Sheet>
  );
}
