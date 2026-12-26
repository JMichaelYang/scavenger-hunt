import { BackButton } from "../../components/back-button";
import { Band } from "../../components/band";
import { HostScreen } from "../components/host-screen";
import styles from "./coming-soon.module.css";

type ComingSoonProps = { title: string; backLabel: string; onBack: () => void };

export function ComingSoon({ title, backLabel, onBack }: ComingSoonProps) {
  return (
    <HostScreen top={<BackButton onClick={onBack}>{backLabel}</BackButton>}>
      <Band title={title} color="waiting" />
      <p className={styles.text}>This page isn’t ready yet.</p>
    </HostScreen>
  );
}
