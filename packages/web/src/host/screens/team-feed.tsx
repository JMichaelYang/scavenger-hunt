import type { GameOverviewDto, TeamEventDto, TeamOverviewDto } from "@scavenger-hunt/sdk";
import { useEffect } from "react";
import { GroupHeading } from "../../components/group-heading";
import { useNow } from "../../state/use-clock";
import { EventRow } from "../components/event-row";
import type { HostGame } from "../state/use-host-game";
import type { SeenEvents } from "../state/use-seen-events";
import styles from "./team-feed.module.css";

type TeamFeedProps = {
  game: HostGame;
  overview: GameOverviewDto;
  team: TeamOverviewDto;
  seenEvents: SeenEvents;
};

export function TeamFeed({ game, overview, team, seenEvents }: TeamFeedProps) {
  const now = useNow();
  const { markShown } = seenEvents;
  const { fresh, seen } = seenEvents.split(team, overview);

  useEffect(() => {
    function markIfVisible() {
      if (document.visibilityState === "visible") markShown(team);
    }

    markIfVisible();
    document.addEventListener("visibilitychange", markIfVisible);
    return () => document.removeEventListener("visibilitychange", markIfVisible);
  }, [markShown, team]);

  const toRow = (event: TeamEventDto, isNew: boolean) => (
    <EventRow key={event.id} event={event} isNew={isNew} team={team} overview={overview} game={game} now={now} />
  );

  return (
    <div className={styles.feed}>
      <GroupHeading label="New">{fresh.length || undefined}</GroupHeading>
      {fresh.length === 0 && <p className={styles.empty}>Nothing since you last looked.</p>}
      {fresh.map((event) => toRow(event, true))}
      <GroupHeading label="Seen" />
      {seen.map((event) => toRow(event, false))}
    </div>
  );
}
