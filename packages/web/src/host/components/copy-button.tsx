import { useEffect, useState } from "react";
import { Button } from "../../components/button";
import { Sheet } from "../../components/sheet";
import styles from "./copy-button.module.css";

const COPIED_FOR_MS = 1600;

type CopyButtonProps = { link: string; label: string; compact?: boolean };

export function CopyButton({ link, label, compact = false }: CopyButtonProps) {
  const [copies, setCopies] = useState(0);
  const [refused, setRefused] = useState(false);

  useEffect(() => {
    if (copies === 0) return;
    const timer = setTimeout(() => setCopies(0), COPIED_FOR_MS);
    return () => clearTimeout(timer);
  }, [copies]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(link);
      setCopies((count) => count + 1);
    } catch {
      setRefused(true);
    }
  }

  return (
    <div className={compact ? styles.compact : undefined}>
      <Button onDark={!compact} onClick={copy}>
        {copies > 0 ? "Copied" : label}
      </Button>
      {refused && (
        <Sheet
          title="Copy this link"
          text="Your phone didn’t let us copy it. Press and hold the link to copy it yourself."
          onClose={() => setRefused(false)}
        >
          <p className={styles.link}>{link}</p>
          <Button primary onClick={() => setRefused(false)}>
            Done
          </Button>
        </Sheet>
      )}
    </div>
  );
}
