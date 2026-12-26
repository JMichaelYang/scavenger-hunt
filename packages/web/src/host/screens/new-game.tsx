import type { GameSummaryDto, HuntSummaryDto, PlayerDto } from "@scavenger-hunt/sdk";
import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { BackButton } from "../../components/back-button";
import { Band } from "../../components/band";
import { Button } from "../../components/button";
import { Chip } from "../../components/chip";
import { ChoiceList } from "../../components/choice-list";
import { Loading } from "../../components/loading";
import { ProblemNotice } from "../../components/problem-notice";
import { Stepper } from "../../components/stepper";
import { TextField } from "../../components/text-field";
import { HostScreen } from "../components/host-screen";
import { toGameId } from "../state/to-game-id";
import type { DraftGameState } from "../state/use-draft-game";
import type { HuntList } from "../state/use-hunts";
import { useTeamDraw } from "../state/use-team-draw";
import styles from "./new-game.module.css";

type NewGameProps = {
  hostKey: string;
  forgetKey: () => void;
  huntList: HuntList;
  games?: GameSummaryDto[];
  draftGame: DraftGameState;
  onDrawn: () => void;
  onBack: () => void;
};

export function NewGame({ hostKey, forgetKey, huntList, games, draftGame, onDrawn, onBack }: NewGameProps) {
  const { draft, chooseHunt, rename, addPlayer, removePlayer, changeTeamCount, fillTeams } = draftGame;
  const { hunts, problem: huntProblem, load } = huntList;
  const { draw, drawing, problem } = useTeamDraw(hostKey, forgetKey, (teams) => {
    fillTeams(teams);
    onDrawn();
  });

  if (!hunts) return huntProblem ? <ProblemNotice problem={huntProblem} tryAgain={load} /> : <Loading />;

  const { name, players, teamCount } = draft;
  const gameId = toGameId(name);
  const taken = games?.some((game) => game.id === gameId) ?? false;
  const huntChosen = hunts.some((hunt) => hunt.id === draft.huntId);
  const ready = huntChosen && gameId !== "" && !taken && players.length > 0;

  return (
    <HostScreen top={<BackButton onClick={onBack}>Games</BackButton>}>
      <Band title="New game" color="waiting" />
      <div className={styles.form} inert={drawing}>
        <ChoiceList
          label="Hunt"
          options={hunts.map((hunt) => ({ value: hunt.id, label: hunt.name, detail: describeHunt(hunt) }))}
          value={draft.huntId}
          onChange={chooseHunt}
        />
        <TextField
          label="Game name"
          value={name}
          note={describeName(name, gameId, taken)}
          maxLength={60}
          aria-invalid={taken}
          onChange={rename}
        />
        <Players players={players} onAdd={addPlayer} onRemove={removePlayer} />
        <Stepper
          label="Teams"
          value={String(teamCount)}
          lessLabel="Fewer teams"
          moreLabel="More teams"
          atMin={teamCount <= 1}
          atMax={teamCount >= players.length}
          onLess={() => changeTeamCount(teamCount - 1)}
          onMore={() => changeTeamCount(teamCount + 1)}
        />
        <div className={styles.draw}>
          {problem && <p role="alert">{problem}</p>}
          <Button primary onDark disabled={!ready || drawing} onClick={() => draw(draft)}>
            {drawing ? "Drawing teams…" : "Draw teams"}
          </Button>
        </div>
      </div>
    </HostScreen>
  );
}

type PlayersProps = { players: PlayerDto[]; onAdd: (name: string) => void; onRemove: (id: string) => void };

function Players({ players, onAdd, onRemove }: PlayersProps) {
  const [name, setName] = useState("");
  const input = useRef<HTMLInputElement>(null);

  function add(event: FormEvent) {
    event.preventDefault();
    if (name.trim()) onAdd(name.trim());
    setName("");
    input.current?.focus();
  }

  return (
    <div>
      <form className={styles.add} onSubmit={add}>
        <TextField
          ref={input}
          label={players.length > 0 ? `Who’s playing? ${players.length} so far` : "Who’s playing?"}
          value={name}
          placeholder="Name"
          maxLength={40}
          autoCapitalize="words"
          enterKeyHint="enter"
          onChange={setName}
        />
        <Button type="submit">Add</Button>
      </form>
      {players.length > 0 && (
        <div className={styles.chips}>
          {players.map((player) => (
            <Chip key={player.id} name={player.name} removable onClick={() => onRemove(player.id)} />
          ))}
        </div>
      )}
    </div>
  );
}

function describeName(name: string, gameId: string, taken: boolean): string {
  if (taken) return `There’s already a game called ${gameId}. Pick another name.`;
  if (gameId === name) return "Players see this in their link.";
  if (gameId === "") return "Use at least one letter from a to z, or a number.";
  return `Players see ${gameId} in their link.`;
}

function describeHunt({ quests, durationMs }: HuntSummaryDto): string {
  const minutes = Math.round(durationMs / 60_000);
  const duration = minutes % 60 === 0 ? count(minutes / 60, "hour") : count(minutes, "minute");
  return `${count(quests.length, "task")}, ${duration}`;
}

function count(amount: number, thing: string): string {
  return `${amount} ${thing}${amount === 1 ? "" : "s"}`;
}
