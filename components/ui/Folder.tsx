"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";

import { PhotoPrint } from "@/components/ui/PhotoPrint";
import { type PhotoId, photos as library } from "@/content/photos";
import { cn } from "@/lib/cn";
import { type Tone, toneVar } from "@/lib/tone";

type FolderProps = {
  label: string;
  tone: Tone;
  /** Two or three, left to right. With three, the middle one is in front. */
  photos: readonly PhotoId[];
  href: string;
  /** Sets the width. Open photos reach about 40% past either side. */
  className?: string;
  /** Starts open, and closes once another folder is used. */
  defaultOpen?: boolean;
};

type Slot = { x: number; bottom: number; rotation: number; front?: boolean };

const fans: Record<number, readonly Slot[]> = {
  2: [
    { x: 17, bottom: 50, rotation: -8 },
    { x: 73, bottom: 56, rotation: 6 },
  ],
  3: [
    { x: 10, bottom: 50, rotation: -9 },
    { x: 50, bottom: 58, rotation: 0, front: true },
    { x: 91, bottom: 50, rotation: 10 },
  ],
};

function photoWidth(photo: PhotoId, front?: boolean): number {
  const landscape = library[photo].width / library[photo].height > 1.2;
  if (landscape) return front ? 75 : 64;
  return front ? 61 : 55;
}

/**
 * A link that opens like a folder: hover or focus fans the photos out, a click follows the link.
 * On touch the first tap opens it and the second goes. While open the link has `data-open`.
 */
export function Folder({ label, tone, photos, href, className, defaultOpen = false }: FolderProps) {
  const [open, setOpen] = useState(defaultOpen);
  const link = useRef<HTMLAnchorElement>(null);
  const tapOpens = useRef(false);

  // Taps do not always move focus, so a tap elsewhere has to close the folder.
  useEffect(() => {
    if (!open) return;
    function closeOutside(event: PointerEvent) {
      if (!link.current?.contains(event.target as Node)) setOpen(false);
    }
    // A folder that started open has no pointer or focus to lose, so another one closes it.
    function closeForAnother(event: Event) {
      const other = (event.target as Element).closest?.("[data-folder]");
      if (other && other !== link.current) setOpen(false);
    }
    document.addEventListener("pointerdown", closeOutside);
    document.addEventListener("pointerover", closeForAnother);
    document.addEventListener("focusin", closeForAnother);
    return () => {
      document.removeEventListener("pointerdown", closeOutside);
      document.removeEventListener("pointerover", closeForAnother);
      document.removeEventListener("focusin", closeForAnother);
    };
  }, [open]);

  return (
    <a
      ref={link}
      href={href}
      draggable={false}
      data-folder
      data-open={open || undefined}
      className={cn(
        "group/folder block rounded-2xl text-center [-webkit-touch-callout:none]",
        className,
      )}
      style={{ "--tone": toneVar(tone) } as CSSProperties}
      onPointerEnter={(event) => event.pointerType !== "touch" && setOpen(true)}
      onPointerLeave={(event) => event.pointerType !== "touch" && setOpen(false)}
      onFocus={(event) => event.currentTarget.matches(":focus-visible") && setOpen(true)}
      onBlur={() => setOpen(false)}
      onPointerDown={(event) => {
        tapOpens.current = event.pointerType === "touch" && !open;
      }}
      onClick={(event) => {
        if (!tapOpens.current) return;
        tapOpens.current = false;
        event.preventDefault();
        setOpen(true);
      }}
    >
      <span aria-hidden className="relative block aspect-[211/149]">
        <span className="absolute inset-0 transition-opacity group-data-open/folder:opacity-0">
          <svg viewBox="0 0 211 149" className="size-full">
            <path
              d="M0 14Q0 0 14 0H72Q79 0 84 4L95 13Q99 16 105 16H197Q211 16 211 30V135Q211 149 197 149H14Q0 149 0 135Z"
              className="fill-[color-mix(in_oklab,var(--tone)_70%,var(--color-ink))]"
            />
          </svg>
          <span className="absolute inset-x-[6.5%] top-[15%] h-1/2 rounded-md bg-white" />
        </span>

        {photos.map((photo, index) => {
          const slot = fans[photos.length]?.[index];
          if (!slot) return null;
          return (
            <span
              key={photo}
              className={cn(
                "absolute -translate-x-1/2 translate-y-1/2 scale-75 opacity-0 transition duration-250 group-data-open/folder:translate-y-0 group-data-open/folder:scale-100 group-data-open/folder:opacity-100",
                slot.front && "z-1",
              )}
              style={{
                left: `${slot.x}%`,
                bottom: `${slot.bottom}%`,
                width: `${photoWidth(photo, slot.front)}%`,
              }}
            >
              <PhotoPrint photo={photo} sizes="180px" rotation={slot.rotation} />
            </span>
          );
        })}

        <span className="absolute inset-x-0 bottom-0 z-2 h-[76%] origin-bottom rounded-[0.9rem] bg-(--tone) transition-transform duration-250 group-data-open/folder:transform-[perspective(1440px)_rotateX(-35deg)]" />
      </span>
      <span className="mt-3 block font-hand text-2xl leading-tight text-balance sm:relative sm:left-1/2 sm:w-max sm:-translate-x-1/2 sm:text-3xl">
        {label}
      </span>
    </a>
  );
}
