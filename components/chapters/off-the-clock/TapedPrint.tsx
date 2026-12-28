import type { CSSProperties } from "react";

import type { Print } from "@/components/chapters/off-the-clock/wall";
import { PhotoPrint } from "@/components/ui/PhotoPrint";
import { cn } from "@/lib/cn";
import { isTodo } from "@/lib/todo";
import { type Tone, toneVar } from "@/lib/tone";

type TapedPrintProps = {
  print: Print;
  tape: Tone;
  rotation: number;
  state: "resting" | "lit" | "dimmed";
  className?: string;
  style?: CSSProperties;
};

/** An instant print taped to the wall. */
export function TapedPrint({ print, tape, rotation, state, className, style }: TapedPrintProps) {
  const { photo, caption } = print;
  return (
    <div
      data-state={state}
      className={cn(
        "rounded-md transition-[opacity,scale,translate]",
        state === "lit" && "z-10 scale-105 outline-4 outline-blue",
        state === "dimmed" && "opacity-30",
        className,
      )}
      style={{ ...style, rotate: `${rotation}deg` }}
    >
      {isTodo(photo) ? (
        <figure className="rounded-md bg-white p-3 text-ink shadow-lg shadow-ink/25">
          <div className="grid aspect-square place-content-center justify-items-center gap-1 rounded-xs bg-tomato p-2 text-center text-[13px] leading-tight font-semibold">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinejoin="round"
              aria-hidden
              className="size-8"
            >
              <path d="M3 8.5A2.5 2.5 0 0 1 5.5 6H7l1.5-2h7L17 6h1.5A2.5 2.5 0 0 1 21 8.5v8a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 16.5Z" />
              <circle cx="12" cy="12.5" r="3.5" />
            </svg>
            {photo.todo}
          </div>
          <figcaption className="pt-2 text-center font-hand text-[1.5em] leading-tight">
            {caption}
          </figcaption>
        </figure>
      ) : (
        <PhotoPrint
          photo={photo}
          frame="print"
          caption={caption}
          sizes="(min-width: 640px) 240px, 30vw"
        />
      )}
      <span
        aria-hidden
        className="absolute -top-2.5 left-1/2 h-5 w-2/5 max-w-[58px] -translate-x-1/2 opacity-90"
        style={{ background: toneVar(tape) }}
      />
    </div>
  );
}
