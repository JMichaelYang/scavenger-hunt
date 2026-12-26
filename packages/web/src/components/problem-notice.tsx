import type { ComponentProps } from "react";
import { Notice } from "./notice";
import { ProblemMessage } from "./problem-message";

export function ProblemNotice(props: ComponentProps<typeof ProblemMessage>) {
  return (
    <Notice>
      <ProblemMessage {...props} />
    </Notice>
  );
}
