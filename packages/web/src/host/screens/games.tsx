import type { GameSummaryDto } from "@scavenger-hunt/sdk";
import { Button } from "../../components/button";
import { NextIcon } from "../../components/icons";
import { Loading } from "../../components/loading";
import { ProblemMessage } from "../../components/problem-message";
import { ProblemNotice } from "../../components/problem-notice";
import { Strip } from "../../components/strip";
import { getStage, useNow } from "../../state/use-clock";
import type { Stage } from "../../state/use-clock";
import { HostScreen } from "../components/host-screen";
import type { GameList } from "../state/use-games";
import type { HostPage } from "../state/use-host-page";
import styles from "./games.module.css";

const STAGES: Stage[] = ["running", "before", "over"];

export function Games({ list, onOpen }: { list: GameList; onOpen: (page: HostPage) => void }) {
  const { games, problem, refresh } = list;
  const now = useNow();

  if (!games) return problem ? <ProblemNotice problem={problem} tryAgain={refresh} /> : <Loading />;

  const rows = STAGES.flatMap((stage) =>
    games.filter((game) => getStage(game, now) === stage).map((game) => ({ game, stage })),
  );

  return (
    <>
      <HostScreen top={<h1 className={styles.title}>Games</h1>}>
        <div className={styles.rows}>
          {rows.map(({ game, stage }) => (
            <button
              key={game.id}
              type="button"
              className={styles[stage]}
              onClick={() => onOpen({ name: "game", gameId: game.id })}
            >
              <span>
                <span className={styles.name}>{game.id}</span>
                <span className={styles.note}>{game.huntName ?? game.huntId}</span>
                <span className={styles.note}>{describeStage(game, stage, now)}</span>
              </span>
              <NextIcon />
            </button>
          ))}
        </div>
        <div className={styles.actions}>
          {games.length === 0 && <p className={styles.empty}>You haven’t made any games yet.</p>}
          <Button primary onDark onClick={() => onOpen({ name: "newGame" })}>
            New game
          </Button>
        </div>
      </HostScreen>
      {problem && (
        <Strip>
          <ProblemMessage problem={problem} tryAgain={refresh} />
        </Strip>
      )}
    </>
  );
}

function describeStage({ startsAt, endsAt }: GameSummaryDto, stage: Stage, now: number): string {
  if (stage === "running") return endsAt === undefined ? "Running" : `Running, ends ${formatMoment(endsAt, now)}`;
  if (stage === "before") return startsAt === undefined ? "Not started" : `Starts ${formatMoment(startsAt, now)}`;
  return endsAt === undefined ? "Finished" : `Finished ${formatDay(endsAt)}`;
}

function formatMoment(at: number, now: number): string {
  const time = `at ${new Date(at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}`;
  return formatDay(at) === formatDay(now) ? time : `${formatDay(at)} ${time}`;
}

function formatDay(at: number): string {
  return new Date(at).toLocaleDateString([], { month: "long", day: "numeric" });
}
