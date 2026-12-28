import { type ReactNode, type Ref, useEffect, useRef, useState } from "react";

import type { Position } from "@/components/canvas/controlCamera";
import type { Tool } from "@/components/canvas/gestures";
import { stops } from "@/components/canvas/stops";
import { useComment } from "@/components/ui/CommentDialog";
import { CheckIcon } from "@/components/ui/icons";
import { type ChapterId, chapters } from "@/content/chapters";
import { cn } from "@/lib/cn";
import { toneVar } from "@/lib/tone";

type ToolbarProps = {
  position: Position;
  built: ReadonlySet<ChapterId>;
  tool: Tool;
  touring: boolean;
  /** Builds everything again, from the first chapter on. */
  onRewatch: () => void;
  /** The camera writes the zoom here, so React does not render per frame. */
  percent: Ref<HTMLSpanElement>;
  onTool: (tool: Tool) => void;
  onGo: (place: number) => void;
  onTour: () => void;
  onRevealAll: () => void;
  onStartOver: () => void;
  onZoom: (factor: number) => void;
  onFit: () => void;
};

/** The canvas's tools: chapters, pointer or hand, a tour, and the zoom. */
export function Toolbar({
  position,
  built,
  tool,
  touring,
  percent,
  onTool,
  onGo,
  onTour,
  onRewatch,
  onRevealAll,
  onStartOver,
  onZoom,
  onFit,
}: ToolbarProps) {
  const { open } = useComment();
  const action = useRef<HTMLButtonElement>(null);
  const allBuilt = built.size === chapters.length;

  return (
    <div
      role="toolbar"
      aria-label="Canvas"
      data-canvas-ui
      className="fixed bottom-4 left-1/2 z-20 flex -translate-x-1/2 cursor-default items-center gap-0.5 rounded-2xl border border-raise bg-panel p-1 text-sm font-semibold whitespace-nowrap shadow-lg shadow-ink/25"
    >
      <p aria-live="polite" className="sr-only">
        {position.overview ? "Overview" : stops[position.place]!.label}
      </p>
      <ChapterMenu position={position} built={built} onGo={onGo} />
      <IconButton label="Pointer" pressed={tool === "pointer"} onClick={() => onTool("pointer")}>
        <path d="M5 4l14 6-6 2.5L10.5 19z" fill="currentColor" />
      </IconButton>
      <IconButton label="Hand" pressed={tool === "hand"} onClick={() => onTool("hand")}>
        <path d="M8 13V6.5a1.5 1.5 0 0 1 3 0V11m0-.5v-6a1.5 1.5 0 0 1 3 0V11m0-4.5a1.5 1.5 0 0 1 3 0V12m0-2.5a1.5 1.5 0 0 1 3 0V15a6 6 0 0 1-6 6h-1.5a6 6 0 0 1-4.7-2.3L4.3 14.2a1.5 1.5 0 0 1 2.3-1.9L8 13.7" />
      </IconButton>
      <IconButton label="Leave a comment" onClick={() => open()}>
        <path d="M4 20v-8a8 8 0 1 1 8 8z" />
      </IconButton>
      <Divider />
      <IconButton label="Start over" disabled={built.size === 0} onClick={onStartOver}>
        <path d="M4 5v4h4M4.5 9A8 8 0 1 1 4 13M12 8v4.5l3 1.8" />
      </IconButton>
      <button
        type="button"
        ref={action}
        onClick={allBuilt && !touring ? onRewatch : onTour}
        className="flex min-h-9 items-center gap-1.5 rounded-xl bg-blue px-3 text-on-blue transition-transform active:scale-97"
      >
        <svg aria-hidden viewBox="0 0 12 12" className="size-2.5" fill="currentColor">
          <path d={touring ? "M1 1h10v10H1z" : "M2 0.5 11 6 2 11.5z"} />
        </svg>
        {/* Both words share one cell, so the bar keeps its width. */}
        <span className="grid text-center *:col-start-1 *:row-start-1">
          <span aria-hidden={touring} className={cn(touring && "invisible")}>
            {allBuilt ? "Rewatch" : "Show me around"}
          </span>
          <span aria-hidden={!touring} className={cn(!touring && "invisible")}>
            Stop
          </span>
        </span>
      </button>
      {!allBuilt && (
        <TextButton
          onClick={() => {
            // This button goes once all is built, so the keyboard's place moves on now.
            action.current?.focus();
            onRevealAll();
          }}
        >
          Reveal all
        </TextButton>
      )}
      <Divider />
      <IconButton label="Zoom out" onClick={() => onZoom(0.8)}>
        <path d="M5 12h14" />
      </IconButton>
      <span
        ref={percent}
        className="w-10 text-center font-code text-xs text-mute"
        suppressHydrationWarning
      />
      <IconButton label="Zoom in" onClick={() => onZoom(1.25)}>
        <path d="M5 12h14M12 5v14" />
      </IconButton>
      <Divider />
      <TextButton pressed={position.overview} onClick={onFit}>
        Fit
      </TextButton>
    </div>
  );
}

/** Every stop by name, with a tick on those that are built. */
function ChapterMenu({ position, built, onGo }: Pick<ToolbarProps, "position" | "built" | "onGo">) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      root.current?.querySelector("button")?.focus();
    }
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={root} className="relative">
      <IconButton label="Chapters" expanded={open} onClick={() => setOpen(!open)}>
        <path d="m12 3 9 5-9 5-9-5zM3 12.5l9 5 9-5M3 17l9 5 9-5" />
      </IconButton>
      {open && (
        <ul className="absolute bottom-full left-0 mb-4 w-64 origin-bottom-left rounded-2xl border border-raise bg-panel p-1.5 shadow-lg shadow-ink/25 transition duration-150 starting:scale-97 starting:opacity-0">
          {stops.map(({ label }, place) => {
            const chapter = chapters[place - 1];
            const here = !position.overview && place === position.place;
            return (
              <li key={label}>
                <button
                  type="button"
                  aria-current={here || undefined}
                  onClick={() => {
                    setOpen(false);
                    onGo(place);
                  }}
                  className="flex min-h-11 w-full items-center gap-3 rounded-xl px-3 text-left aria-[current]:bg-raise pointer-fine:hover:bg-raise"
                >
                  <span
                    aria-hidden
                    className="size-3 rounded-xs"
                    style={{ background: chapter ? toneVar(chapter.tone) : "var(--color-mute)" }}
                  />
                  {label}
                  {chapter && built.has(chapter.id) && (
                    <span className="ml-auto text-lg">
                      <CheckIcon />
                      <span className="sr-only">built</span>
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

const Divider = () => <span aria-hidden className="mx-1 h-5 w-px shrink-0 bg-raise" />;

type ButtonProps = {
  /** Stays focusable, so the keyboard keeps its place. */
  disabled?: boolean;
  pressed?: boolean;
  onClick: () => void;
  children: ReactNode;
};

const look = (disabled?: boolean) =>
  disabled ? "opacity-40" : "active:scale-97 pointer-fine:not-aria-pressed:hover:bg-raise";

function TextButton({ pressed, onClick, children }: Omit<ButtonProps, "disabled">) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        "min-h-9 rounded-xl px-2.5 transition aria-pressed:bg-raise pointer-coarse:min-h-11",
        look(),
      )}
    >
      {children}
    </button>
  );
}

function IconButton({
  label,
  expanded,
  disabled,
  pressed,
  onClick,
  children,
}: ButtonProps & { label: string; expanded?: boolean }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-expanded={expanded}
      aria-disabled={disabled}
      aria-pressed={pressed}
      onClick={disabled ? undefined : onClick}
      className={cn(
        "grid size-9 shrink-0 place-items-center rounded-xl transition aria-expanded:bg-raise aria-pressed:bg-blue aria-pressed:text-on-blue pointer-coarse:size-11",
        look(disabled),
      )}
    >
      <svg
        aria-hidden
        viewBox="0 0 24 24"
        className="size-[1.125rem]"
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
