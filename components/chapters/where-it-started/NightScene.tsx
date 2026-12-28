import type { CSSProperties } from "react";

import { Laptop } from "@/components/chapters/where-it-started/Laptop";
import type { Night } from "@/components/chapters/where-it-started/night";
import { cn } from "@/lib/cn";

const discClass = "absolute aspect-square w-[13.3%] rounded-full motion-safe:translate-y-(--drop)";

function drop(percent: number) {
  return { "--drop": `${percent}%` } as CSSProperties;
}

/** The sky and the laptop. It only follows the slider, so nothing here has a transition. */
export function NightScene({ night }: { night: Night }) {
  const { morning, dark, sun, moon } = night;
  return (
    <div className="@container relative aspect-[738/410] overflow-hidden rounded-3xl">
      <div aria-hidden>
        <div
          className={cn(
            "absolute inset-0 bg-linear-to-b",
            morning ? "from-[#8fcbff] to-[#ffe0b8]" : "from-[#ff8a5c] to-[#ffa6cf]",
          )}
        />
        <div
          className="absolute inset-0 bg-linear-to-b from-[#0e1030] to-[#303b7d]"
          style={{ opacity: dark }}
        />
        <div
          className={cn(
            discClass,
            "bg-[#ffd66b]",
            morning ? "top-[8%] left-[6.6%]" : "top-[50%] right-[6.6%]",
          )}
          style={{ ...drop(dark * 460), opacity: sun }}
        />
        <div
          className={cn(discClass, "top-[4%] left-[43.35%] bg-[#f5f5f0]")}
          style={{ ...drop((1 - dark) * 200), opacity: moon }}
        />
      </div>
      <Laptop night={night} />
    </div>
  );
}
