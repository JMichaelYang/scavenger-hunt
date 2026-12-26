import { useState } from "react";

export function useRememberedTab<Name extends string>(tabs: Record<Name, string>, first: Name) {
  const [tab, setTab] = useState<Name>(() => {
    const remembered: unknown = history.state?.tab;
    return typeof remembered === "string" && Object.hasOwn(tabs, remembered) ? (remembered as Name) : first;
  });

  function choose(next: Name) {
    history.replaceState({ ...history.state, tab: next }, "");
    setTab(next);
  }

  return [tab, choose] as const;
}
