import { useEffect, useState } from "react";

const EACH_MS = 1300;

/** One topic after the other, for as long as it is on the page. */
export function Topics({ topics }: { topics: string[] }) {
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => setCurrent((index) => (index + 1) % topics.length), EACH_MS);
    return () => clearInterval(timer);
  }, [topics.length]);

  return (
    <span
      key={current}
      aria-hidden
      className="block transition duration-250 starting:opacity-0 motion-safe:starting:translate-y-[0.5em]"
    >
      {topics[current]}
    </span>
  );
}
