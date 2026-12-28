"use client";

import { type ReactNode, useRef, useState } from "react";

import { cn } from "@/lib/cn";
import { useReducedMotion } from "@/lib/media";
import { type Tone, toneVar } from "@/lib/tone";

const tones: readonly Tone[] = ["tomato", "sky", "lime", "blue", "pink"];
const PIECES = 14;

type PhotoPopProps = {
  label: string;
  /** Size and place of the button. */
  className?: string;
  /** The photo's own shape: corners, border, background. */
  photoClassName?: string;
  children: ReactNode;
};

/** A photo that hops, turns round and throws confetti when it is clicked. */
export function PhotoPop({ label, className, photoClassName, children }: PhotoPopProps) {
  const [turns, setTurns] = useState(0);
  const button = useRef<HTMLButtonElement>(null);
  const burst = useRef<HTMLSpanElement>(null);
  const reducedMotion = useReducedMotion();

  function pop() {
    const size = button.current!.offsetWidth;
    // A transition, so clicking again mid-turn just keeps it going.
    if (!reducedMotion) {
      setTurns((current) => current + 1);
      button.current!.animate(
        [
          { translate: "0 0", easing: "cubic-bezier(0.23, 1, 0.32, 1)" },
          { translate: "0 -14%", offset: 0.4, easing: "cubic-bezier(0.77, 0, 0.175, 1)" },
          { translate: "0 0" },
        ],
        { duration: 700, composite: "add" },
      );
    }
    [...burst.current!.children].forEach((piece, index) => {
      const angle = ((index + (index % 2) * 0.4) / PIECES) * Math.PI * 2;
      const reach = size * (0.75 + (index % 3) * 0.16);
      const end = `translate(${Math.cos(angle) * reach}px, ${Math.sin(angle) * reach * 0.8}px) rotate(${index * 70}deg)`;
      piece.animate(
        reducedMotion
          ? [
              { opacity: 0, transform: end },
              { opacity: 1, transform: end },
              { opacity: 0, transform: end },
            ]
          : [
              { opacity: 1, transform: "translate(0, 0) scale(0.6)" },
              { opacity: 1, transform: end, offset: 0.7 },
              { opacity: 0, transform: end },
            ],
        { duration: 850, easing: "cubic-bezier(0.23, 1, 0.32, 1)" },
      );
    });
  }

  return (
    <button
      ref={button}
      data-feevol="hover"
      type="button"
      aria-label={label}
      onClick={pop}
      className={cn(
        "transition-[scale] active:scale-97 motion-safe:hover:not-active:scale-105",
        className,
      )}
    >
      <span
        ref={burst}
        aria-hidden
        className="pointer-events-none absolute top-1/2 left-1/2 size-0"
      >
        {Array.from({ length: PIECES }, (_, index) => (
          <span
            key={index}
            className={cn(
              "absolute -top-1.5 -left-1.5 block opacity-0",
              ["size-3 rounded-full", "size-3 rounded-xs", "h-1.5 w-4 rounded-full"][index % 3],
            )}
            style={{ background: toneVar(tones[index % tones.length]!) }}
          />
        ))}
      </span>
      <span
        className={cn(
          "absolute inset-0 block overflow-hidden transition-transform duration-700",
          photoClassName,
        )}
        style={{ transform: `perspective(60rem) rotateY(${turns * 360}deg)` }}
      >
        {children}
      </span>
    </button>
  );
}
