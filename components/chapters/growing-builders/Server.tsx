"use client";

import { useId, useState } from "react";

import { PartPhotos } from "@/components/chapters/growing-builders/PartPhotos";
import { type PartId, parts } from "@/components/chapters/growing-builders/parts";
import { ServerDrawing } from "@/components/chapters/growing-builders/ServerDrawing";
import type { ChapterProps } from "@/components/chapters/types";
import { cn } from "@/lib/cn";
import { toneFill } from "@/lib/tone";

function Hint() {
  return (
    <>
      <span className="pointer-coarse:hidden">hover a part</span>
      <span className="hidden pointer-coarse:inline">tap a part</span>
    </>
  );
}

/**
 * The server, taken apart. One part is always open: hover, focus or tap another to see its photos.
 * On the canvas it fills the chapter's design frame; stacked, the photos sit below or beside it.
 */
export function Server({ layout, built }: ChapterProps) {
  const [open, setOpen] = useState<PartId>("events");
  const id = useId();
  const canvas = layout === "canvas";

  const buttons = parts.map((part) => {
    const isOpen = part.id === open;
    return (
      <button
        key={part.id}
        type="button"
        aria-expanded={isOpen}
        aria-controls={`${id}-${part.id}`}
        onPointerEnter={(event) => event.pointerType !== "touch" && setOpen(part.id)}
        onFocus={() => setOpen(part.id)}
        onClick={() => setOpen(part.id)}
        className={cn(
          "absolute flex min-h-11 -translate-y-1/2 items-center gap-1 rounded-full font-semibold whitespace-nowrap transition-[scale,opacity] active:scale-97",
          canvas
            ? "right-full flex-row-reverse text-[23px]"
            : "left-full text-[0.9375rem] sm:text-lg",
          built ? "opacity-100 delay-300" : "opacity-0",
        )}
        style={{ top: `${(canvas ? part.leftY : part.rightY) / 9.36}%` }}
      >
        <span aria-hidden className={cn("h-0.5 bg-mute", canvas ? "-mr-2 w-7" : "w-2 sm:w-6")} />
        <span
          className={cn(
            "rounded-full px-2.5 py-1 transition-colors",
            isOpen && toneFill[part.tone],
          )}
        >
          {part.label}
        </span>
      </button>
    );
  });

  const drawing = <ServerDrawing open={open} apart={built} onOpen={setOpen} />;

  const photos = parts.map((part) => {
    const isOpen = part.id === open;
    return (
      <div
        key={part.id}
        id={`${id}-${part.id}`}
        role="group"
        aria-label={`Photos: ${part.label}`}
        className={cn(
          "pointer-events-none absolute transition-[opacity,translate,visibility] duration-250",
          canvas ? "left-[1160px] w-[460px]" : "inset-x-0",
          isOpen ? "opacity-100" : "invisible translate-y-3 opacity-0",
        )}
        // Two photos leave the top of their box empty, so stacked they move up by half of that.
        style={{ top: canvas ? part.photosTop : part.photos.length === 2 ? "-12%" : 0 }}
      >
        <PartPhotos photos={part.photos} label={part.label} active={isOpen} />
        <p
          aria-hidden
          className={cn(
            "font-hand leading-none",
            canvas ? "mt-4 ml-7 text-[42px]" : "mt-4 ml-3 text-3xl",
          )}
        >
          {part.label}
        </p>
        {part.results && (
          <div className={canvas ? "mt-4 ml-7 text-[23px] leading-8" : "mt-2 ml-3"}>
            <p className="font-semibold">{part.results.event}</p>
            {part.results.counts.map(({ count, label }) => (
              <p key={label} className="text-mute">
                <span className="font-bold text-fg">{count}</span> {label}
              </p>
            ))}
          </div>
        )}
      </div>
    );
  });

  if (canvas) {
    return (
      <>
        <div className="absolute top-[-44px] left-[754px] w-[417px]">
          {drawing}
          {buttons}
        </div>
        <p
          aria-hidden
          className="absolute top-[832px] left-[515px] rotate-2 font-hand text-[42px] leading-none whitespace-nowrap text-blue"
        >
          <Hint />
          <svg
            viewBox="0 0 68 66"
            className="absolute bottom-full left-[150px] w-[60px] -rotate-2 fill-none stroke-blue stroke-4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M6 62C6 34 26 18 58 18M44 4 60 18 46 33" />
          </svg>
        </p>
        {photos}
      </>
    );
  }

  return (
    <div className="grid gap-10 md:grid-cols-[25rem_1fr] md:items-center md:gap-6">
      <div>
        <p aria-hidden className="mb-4 font-hand text-3xl text-blue">
          <Hint />
        </p>
        <div className="relative w-[min(40vw,14rem)] md:w-44">
          {drawing}
          {buttons}
        </div>
      </div>
      <div className="relative aspect-[370/450] w-full max-w-md">{photos}</div>
    </div>
  );
}
