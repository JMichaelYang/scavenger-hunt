import { createContext, useContext } from "react";

export const OpenAnswerContext = createContext<((submissionId: string) => void) | undefined>(undefined);

export function useOpenAnswer() {
  const openAnswer = useContext(OpenAnswerContext);
  if (!openAnswer) throw new Error("useOpenAnswer needs an OpenAnswerContext above it");
  return openAnswer;
}
