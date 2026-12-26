import { Loading } from "../components/loading";
import { Notice } from "../components/notice";
import { ProblemMessage } from "../components/problem-message";
import styles from "./host-app.module.css";
import { HostsOnly } from "./screens/hosts-only";
import { useHostKey } from "./state/use-host-key";
import { useKeyCheck } from "./state/use-key-check";

export function HostApp() {
  const [hostKey, forgetKey] = useHostKey();

  if (hostKey === undefined) return <HostsOnly />;
  return <HostScreens key={hostKey} hostKey={hostKey} forgetKey={forgetKey} />;
}

function HostScreens({ hostKey, forgetKey }: { hostKey: string; forgetKey: () => void }) {
  const { accepted, problem, check } = useKeyCheck(hostKey, forgetKey);

  if (accepted) {
    return (
      <main className={styles.screen}>
        <h1 className={styles.title}>Games</h1>
      </main>
    );
  }
  if (!problem) return <Loading />;
  return (
    <Notice>
      <ProblemMessage problem={problem} tryAgain={check} />
    </Notice>
  );
}
