import { Button } from "../components/button";
import { Notice } from "../components/notice";
import { useTheme } from "../theme/use-theme";

export function Over({ onSwitchPlayer }: { onSwitchPlayer: () => void }) {
  const { phrases } = useTheme();

  return (
    <Notice>
      <h1>{phrases.ended}</h1>
      <Button onClick={onSwitchPlayer}>Not you?</Button>
    </Notice>
  );
}
