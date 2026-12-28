import type { ReactNode } from "react";

import type { Position } from "@/components/canvas/controlCamera";
import { stops } from "@/components/canvas/stops";
import { cn } from "@/lib/cn";

type CanvasControlProps = {
  position: Position;
  onGo: (place: number) => void;
  onOverview: () => void;
};

/** Previous, next, where you are, and the overview. In the overview it returns you to your place. */
export function CanvasControl({ position, onGo, onOverview }: CanvasControlProps) {
  const { place, overview } = position;
  return (
    <div
      role="group"
      aria-label="Move around the canvas"
      className="fixed right-6 bottom-6 z-20 flex cursor-default items-center gap-1 rounded-full border border-raise bg-panel p-1 text-base shadow-lg shadow-ink/25"
    >
      <Step to={place - 1} direction="Previous" onGo={onGo}>
        <path d="m15 5-7 7 7 7" />
      </Step>
      <p aria-live="polite" className="w-42 text-center font-semibold">
        {overview ? "Overview" : stops[place]!.label}
      </p>
      <Step to={place + 1} direction="Next" onGo={onGo}>
        <path d="m9 5 7 7-7 7" />
      </Step>
      <ControlButton
        label="Overview"
        pressed={overview}
        onClick={() => (overview ? onGo(place) : onOverview())}
      >
        <path d="M4 5h6v5H4zM14 5h6v5h-6zM4 14h6v5H4zM14 14h6v5h-6z" />
      </ControlButton>
    </div>
  );
}

type StepProps = {
  to: number;
  direction: "Previous" | "Next";
  onGo: (place: number) => void;
  children: ReactNode;
};

function Step({ to, direction, onGo, children }: StepProps) {
  const stop = stops[to];
  return (
    <ControlButton
      label={stop ? `${direction}: ${stop.label}` : direction}
      disabled={!stop}
      onClick={() => stop && onGo(to)}
    >
      {children}
    </ControlButton>
  );
}

type ControlButtonProps = {
  label: string;
  /** Stays focusable, so the keyboard keeps its place at either end of the story. */
  disabled?: boolean;
  pressed?: boolean;
  onClick: () => void;
  children: ReactNode;
};

function ControlButton({ label, disabled, pressed, onClick, children }: ControlButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-disabled={disabled}
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        "grid size-11 place-items-center rounded-full transition aria-pressed:bg-raise",
        disabled ? "opacity-40" : "active:scale-97 pointer-fine:hover:bg-raise",
      )}
    >
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        className="size-5"
        fill="none"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {children}
      </svg>
    </button>
  );
}
