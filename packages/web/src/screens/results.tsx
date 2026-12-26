import { GroupHeading } from "../components/group-heading";
import { LinkButton } from "../components/link-button";
import { Loading } from "../components/loading";
import { Notice } from "../components/notice";
import { PhotoGrid } from "../components/photo-grid";
import { ProblemMessage } from "../components/problem-message";
import { ScoreRow } from "../components/score-row";
import { describePlace } from "../state/describe-place";
import type { Game } from "../state/use-game";
import { useResults } from "../state/use-results";
import { useTheme } from "../theme/use-theme";
import styles from "./results.module.css";
import { SentTile } from "./sent-tile";

type ResultsProps = { game: Game; playerName: string; teamId: string; onSwitchPlayer: () => void };

export function Results({ game, playerName, teamId, onSwitchPlayer }: ResultsProps) {
  const { phrases } = useTheme();
  const { results, problem, load } = useResults(game);

  if (!results) {
    if (!problem || game.problem) return <Loading />;
    return (
      <Notice>
        <ProblemMessage problem={problem} tryAgain={load} />
      </Notice>
    );
  }

  const { standings, gallery } = results;
  const teamsWithMedia = gallery.filter(({ media }) => media.length > 0);

  return (
    <main className={styles.screen}>
      <header className={styles.header}>
        <h1 className={styles.title}>{phrases.ended}</h1>
        <p className={styles.place}>{describePlace(standings, teamId)}</p>
      </header>
      <section>
        <GroupHeading label="Final scores" />
        {standings.map(({ teamId: id, place, teamName, score }) => (
          <ScoreRow key={id} place={place} teamName={teamName} score={score} mine={id === teamId} />
        ))}
      </section>
      <section>
        <GroupHeading label="Everyone’s photos" />
        {teamsWithMedia.length === 0 && (
          <p className={styles.empty}>Nobody sent any this time, so you’ll have to tell the stories yourselves.</p>
        )}
        {teamsWithMedia.map(({ teamId: id, teamName, media }) => (
          <section key={id} className={styles.team}>
            <h3 className={styles.teamName}>{teamName}</h3>
            <PhotoGrid>
              {media.map((item) => (
                <SentTile key={item.id} media={item} teamId={id} getMediaUrl={game.getMediaUrl} />
              ))}
            </PhotoGrid>
          </section>
        ))}
      </section>
      <footer className={styles.player}>
        <span>Playing as {playerName}</span>
        <LinkButton onClick={onSwitchPlayer}>Not you?</LinkButton>
      </footer>
    </main>
  );
}
