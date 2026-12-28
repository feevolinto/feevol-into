import { type RefObject, useCallback, useEffect, useRef, useState } from "react";

import { useReducedMotion } from "@/lib/media";

const MS_PER_CHARACTER = 14;

/**
 * How many characters are typed. Everything, until the element is built and seen; then it types
 * once from nothing. With reduced motion it is always everything.
 */
export function useTyping(target: RefObject<Element | null>, length: number, built: boolean) {
  const reduced = useReducedMotion();
  const [typed, setTyped] = useState(length);
  const done = useRef(false);

  const finish = useCallback(() => {
    done.current = true;
    setTyped(length);
  }, [length]);

  useEffect(() => {
    if (!built || reduced || done.current || !target.current) return;
    let timer: ReturnType<typeof setInterval> | undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        if (done.current) return observer.disconnect();
        setTyped(0); // Cleared while still out of sight, so arriving never shows it vanish.
        if (!entries.at(-1)?.isIntersecting) return;
        observer.disconnect();
        let count = 0;
        timer = setInterval(() => {
          count += 1;
          if (!done.current) setTyped(count);
          if (count < length && !done.current) return;
          done.current = true;
          clearInterval(timer);
        }, MS_PER_CHARACTER);
      },
      { threshold: 0.2 },
    );
    observer.observe(target.current);
    return () => {
      observer.disconnect();
      clearInterval(timer);
    };
  }, [built, reduced, length, target]);

  return { typed: reduced ? length : typed, finish };
}
