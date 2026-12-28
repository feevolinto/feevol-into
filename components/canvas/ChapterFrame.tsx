import { type CSSProperties, memo } from "react";

import { BuildScene } from "@/components/canvas/BuildScene";
import styles from "@/components/canvas/canvas.module.css";
import type { Piece } from "@/components/canvas/pieces";
import { chapterComponents } from "@/components/chapters";
import { type Chapter, type ChapterId, cellOrigin } from "@/content/chapters";
import { cn } from "@/lib/cn";
import { toneFill, toneVar } from "@/lib/tone";

type ChapterFrameProps = {
  chapter: Chapter;
  place: number;
  canvas: boolean;
  built: boolean;
  /** Set while the agents are at work. */
  pieces?: readonly Piece[];
  onBuilt: (id: ChapterId) => void;
};

/** A chapter where it belongs: a box on the canvas, or a section of the page. */
export const ChapterFrame = memo(function ChapterFrame({
  chapter,
  place,
  canvas,
  built,
  pieces,
  onBuilt,
}: ChapterFrameProps) {
  const { id, slug } = chapter;
  const Content = chapterComponents[id];
  const { x, y } = cellOrigin(chapter);
  const ready = !canvas || built;
  const empty = !ready && !pieces;

  return (
    <section
      id={slug}
      data-place={place}
      tabIndex={-1}
      aria-labelledby={`${slug}-heading`}
      className={cn("mx-auto max-w-5xl px-4 py-16 outline-none", styles.chapter)}
      style={
        {
          "--x": `${x}px`,
          "--y": `${y}px`,
          // Pieces are dragged in from outside, where the class would cut them off.
          contentVisibility: pieces && "visible",
        } as CSSProperties
      }
    >
      <div className={styles.box}>
        {empty && <EmptyFrame chapter={chapter} />}
        <div
          data-content
          inert={!ready}
          className={cn(
            styles.content,
            canvas && "transition-opacity duration-500",
            empty && "invisible opacity-0",
          )}
        >
          <Content layout={canvas ? "canvas" : "stacked"} built={ready} />
        </div>
        {canvas && pieces && <BuildScene pieces={pieces} onDone={() => onBuilt(id)} />}
      </div>
    </section>
  );
});

/** AboutCanvas handles the click, wherever in the frame it lands. */
function EmptyFrame({ chapter: { label, buildLabel, tone } }: { chapter: Chapter }) {
  return (
    <div
      data-build
      className="group/frame absolute inset-x-0 top-2.5 h-240 cursor-pointer"
      style={{ "--tone": toneVar(tone) } as CSSProperties}
    >
      <svg aria-hidden className="absolute inset-0 size-full overflow-visible">
        <rect
          width="100%"
          height="100%"
          rx={40}
          strokeWidth={4}
          strokeDasharray="14 10"
          className="fill-(--tone) stroke-(--tone) transition-[fill-opacity] [fill-opacity:0] pointer-fine:group-hover/frame:[fill-opacity:0.14]"
        />
      </svg>
      <span
        aria-hidden
        className={cn(
          "absolute bottom-full left-0 mb-3 rounded-xl px-6 py-3 text-[1.75rem] leading-tight font-semibold",
          toneFill[tone],
        )}
      >
        {label}
      </span>
      <button
        data-feevol
        type="button"
        className={cn(
          "absolute top-1/2 left-1/2 flex -translate-1/2 items-center gap-6 rounded-full border-3 border-mute bg-raise py-5 pr-12 pl-5 text-[2.875rem] leading-none font-semibold whitespace-nowrap transition active:scale-97 pointer-fine:group-hover/frame:border-(--tone) pointer-fine:group-hover/frame:bg-(--tone)",
          tone === "blue"
            ? "pointer-fine:group-hover/frame:text-on-blue"
            : "pointer-fine:group-hover/frame:text-ink",
        )}
      >
        <span
          className={cn(
            "grid size-19 place-items-center rounded-full transition-colors pointer-fine:group-hover/frame:bg-ink pointer-fine:group-hover/frame:text-(--tone)",
            toneFill[tone],
          )}
        >
          <svg aria-hidden viewBox="0 0 24 24" className="size-3/5">
            <path
              d="M12 4v16M4 12h16"
              stroke="currentColor"
              strokeWidth={3}
              strokeLinecap="round"
            />
          </svg>
        </span>
        {buildLabel}
      </button>
    </div>
  );
}
