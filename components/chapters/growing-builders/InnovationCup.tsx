"use client";

import { useId, useRef, useState } from "react";

import { PhotoPrint } from "@/components/ui/PhotoPrint";
import { cn } from "@/lib/cn";

const results = [
  { count: "120+", label: "new founders" },
  { count: "25+", label: "new projects and ventures" },
];

/** The photo straightens on hover, focus or tap, and what the event produced slides up over it. */
export function InnovationCup({ className }: { className?: string }) {
  const [open, setOpen] = useState(false);
  const touch = useRef(false);
  const id = useId();

  return (
    // The pointer is watched here, on a box that does not tilt, so the edges cannot flicker.
    <div
      className={className}
      onPointerEnter={(event) => event.pointerType !== "touch" && setOpen(true)}
      onPointerLeave={(event) => event.pointerType !== "touch" && setOpen(false)}
    >
      <div
        className={cn(
          "@container relative transition-[rotate,scale] duration-250",
          open ? "scale-104" : "rotate-4 has-active:scale-97",
        )}
      >
        <PhotoPrint photo="innovation-cup" sizes="(min-width: 640px) 480px, 92vw" />
        <div className="absolute inset-1 overflow-hidden rounded-lg">
          <div
            id={id}
            className={cn(
              "absolute inset-x-0 bottom-0 flex min-h-[43%] items-center gap-[8cqw] bg-ink/92 px-[6cqw] py-3 text-white transition-[opacity,translate,visibility] duration-250 noscript:visible noscript:translate-y-0 noscript:opacity-100",
              open ? "opacity-100" : "invisible translate-y-full opacity-0",
            )}
          >
            {results.map(({ count, label }) => (
              <p key={label} className="text-[max(0.875rem,3.4cqw)] leading-snug font-semibold">
                <span className="block text-[11.5cqw] leading-none font-bold tracking-tighter text-lime">
                  {count}{" "}
                </span>
                {label}
              </p>
            ))}
          </div>
        </div>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          aria-label="What Innovation Cup Mindanao produced"
          className="absolute inset-0 rounded-xl"
          onPointerDown={(event) => {
            touch.current = event.pointerType === "touch";
          }}
          onClick={(event) => {
            // A mouse has already opened it by hovering. A click without a pointer is the keyboard.
            if (touch.current || event.detail === 0) setOpen(!open);
          }}
          onFocus={(event) => event.currentTarget.matches(":focus-visible") && setOpen(true)}
          onBlur={() => setOpen(false)}
          onKeyDown={(event) => event.key === "Escape" && setOpen(false)}
        />
      </div>
    </div>
  );
}
