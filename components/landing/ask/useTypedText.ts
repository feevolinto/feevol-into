import { useCallback, useEffect, useRef, useState } from "react";

const DURATION = 300;

/** Text that can be set at once or typed out. Setting it stops the typing. */
export function useTypedText(initial: string) {
  const [text, setText] = useState(initial);
  const frame = useRef(0);

  const set = useCallback((next: string) => {
    cancelAnimationFrame(frame.current);
    setText(next);
  }, []);

  const type = useCallback((next: string) => {
    cancelAnimationFrame(frame.current);
    const start = performance.now();
    function step(now: number) {
      const progress = Math.min(1, Math.max(0, (now - start) / DURATION));
      setText(next.slice(0, Math.ceil(progress * next.length)));
      if (progress < 1) frame.current = requestAnimationFrame(step);
    }
    frame.current = requestAnimationFrame(step);
  }, []);

  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  return { text, set, type };
}
