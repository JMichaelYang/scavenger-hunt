import { LinkButton } from "../components/link-button";
import { useTheme } from "../theme/use-theme";
import styles from "./waiting.module.css";

type WaitingProps = { playerName: string; teamName: string; onSwitchPlayer: () => void };

export function Waiting({ playerName, teamName, onSwitchPlayer }: WaitingProps) {
  const { phrases, pictures } = useTheme();

  return (
    <main className={styles.screen}>
      <div className={styles.player}>
        <span>
          {playerName}, {teamName}
        </span>
        <LinkButton onClick={onSwitchPlayer}>Not you?</LinkButton>
      </div>
      <header className={styles.header}>
        <h1 className={styles.title}>{phrases.waiting}</h1>
        <p className={styles.help}>Your tasks show up here as soon as the hunt starts.</p>
      </header>
      <img className={styles.picture} src={pictures.waiting} alt="" />
    </main>
  );
}
