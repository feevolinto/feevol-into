import { type RefObject, useCallback, useEffect, useRef, useState } from "react";

import { streamAnswer } from "@/components/landing/ask/streamAnswer";

const THINKING_MS = 950;

export type Phase = "thinking" | "writing";

/** Thinks for a moment, then writes the answer. Whoever reaches into the answer gets it at once. */
export function useAnswering(caret: RefObject<HTMLElement | null>) {
  const [phase, setPhase] = useState<Phase>();
  const stop = useRef<() => void>(undefined);

  const finish = useCallback(() => {
    stop.current?.();
    stop.current = undefined;
    setPhase(undefined);
  }, []);

  const answer = useCallback(
    (panelId: string) => {
      finish();
      setPhase("thinking");
      const timer = setTimeout(() => {
        const panel = document.getElementById(panelId);
        if (!panel || !caret.current) return finish();
        // Before the panel is shown, so nothing flashes.
        stop.current = streamAnswer(panel, caret.current, finish);
        setPhase("writing");
      }, THINKING_MS);
      stop.current = () => clearTimeout(timer);
    },
    [caret, finish],
  );

  useEffect(() => () => stop.current?.(), []);

  return { phase, answer, finish };
}
