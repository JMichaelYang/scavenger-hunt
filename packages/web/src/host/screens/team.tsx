import type { GameOverviewDto } from "@scavenger-hunt/sdk";
import { BackButton } from "../../components/back-button";
import { Band } from "../../components/band";
import { HostScreen } from "../components/host-screen";
import { Tabs } from "../components/tabs";
import type { HostGame } from "../state/use-host-game";
import { useRememberedTab } from "../state/use-remembered-tab";
import type { SeenEvents } from "../state/use-seen-events";
import { TeamFeed } from "./team-feed";
import { TeamTasks } from "./team-tasks";
import styles from "./team.module.css";

const TABS = { feed: "What happened", tasks: "Tasks" };

type TeamProps = {
  game: HostGame;
  overview: GameOverviewDto;
  teamId: string;
  seenEvents: SeenEvents;
  onBack: () => void;
};

export function Team({ game, overview, teamId, seenEvents, onBack }: TeamProps) {
  const [tab, chooseTab] = useRememberedTab(TABS, "feed");
  const team = overview.teams.find(({ id }) => id === teamId);
  const top = <BackButton onClick={onBack}>All teams</BackButton>;

  if (!team) {
    return (
      <HostScreen top={top}>
        <Band title="Team not found" color="waiting" />
        <p className={styles.message}>This team isn’t in this game. Go back and pick another one.</p>
      </HostScreen>
    );
  }

  const players = team.players.map(({ name }) => name).join(", ");
  if (game.stage === "before") {
    return (
      <HostScreen top={top}>
        <Band title={team.name} text={players} color="highlight" />
        <p className={styles.message}>The game hasn’t started yet. What this team does will show up here.</p>
      </HostScreen>
    );
  }

  return (
    <HostScreen top={top}>
      <Band title={team.name} text={players} value={team.progress.score} color="highlight" />
      <Tabs tabs={TABS} chosen={tab} onChoose={chooseTab} />
      <div role="tabpanel" aria-label={TABS[tab]}>
        {tab === "feed" ? (
          <TeamFeed game={game} overview={overview} team={team} seenEvents={seenEvents} />
        ) : (
          <TeamTasks game={game} overview={overview} team={team} />
        )}
      </div>
    </HostScreen>
  );
}
