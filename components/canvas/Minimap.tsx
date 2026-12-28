import type { MouseEvent, Ref } from "react";

import { nearestPlace, stops } from "@/components/canvas/stops";
import { type ChapterId, WORLD, chapters } from "@/content/chapters";
import { cn } from "@/lib/cn";
import { toneVar } from "@/lib/tone";

const share = (value: number, of: number) => `${(value / of) * 100}%`;

type MinimapProps = {
  built: ReadonlySet<ChapterId>;
  /** The outline of what is on screen. The camera moves it, in fractions of the world. */
  frame: Ref<HTMLSpanElement>;
  onGo: (place: number) => void;
};

/** The whole canvas in small. For the pointer only: the toolbar's chapter list does the same. */
export function Minimap({ built, frame, onGo }: MinimapProps) {
  function go(event: MouseEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    onGo(
      nearestPlace({
        x: ((event.clientX - box.left) / box.width) * WORLD.width,
        y: ((event.clientY - box.top) / box.height) * WORLD.height,
      }),
    );
  }

  return (
    <div
      aria-hidden
      data-canvas-ui
      onClick={go}
      className="fixed right-16 bottom-5 z-20 hidden w-48 cursor-pointer overflow-hidden rounded-2xl border border-raise bg-panel shadow-lg shadow-ink/25 min-[1360px]:block"
      style={{ aspectRatio: `${WORLD.width} / ${WORLD.height}` }}
    >
      {stops.map(({ label, rect }, place) => {
        const chapter = chapters[place - 1];
        return (
          <span
            key={label}
            className={cn(
              "absolute rounded-xs transition-opacity duration-500",
              chapter && !built.has(chapter.id) && "opacity-35",
            )}
            style={{
              left: share(rect.x, WORLD.width),
              top: share(rect.y, WORLD.height),
              width: share(rect.width, WORLD.width),
              height: share(rect.height, WORLD.height),
              background: chapter ? toneVar(chapter.tone) : "var(--color-mute)",
            }}
          />
        );
      })}
      <span
        ref={frame}
        className="absolute inset-0 origin-top-left rounded-xs outline-2 -outline-offset-1 outline-fg"
      />
    </div>
  );
}
