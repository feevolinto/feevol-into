import Image from "next/image";

import { PhotoSlot } from "@/components/ui/PhotoSlot";
import { site } from "@/content/site";
import {
  dotPortraitState,
  PORTRAIT_ID,
  PORTRAIT_RATIO,
  staleMessage,
} from "@/scripts/dotify-portrait";

/**
 * DotPortrait (FI-022): the hero photo as fine white dots on the dark board.
 *
 * The dots are a committed SVG, public/dots/IMG-01.svg, made from the photo by
 * `node scripts/dotify-portrait.ts` (see that file for the why and how). This
 * component only places it: no canvas, no client JavaScript.
 *
 * - No IMG-01 yet: the PhotoSlot placeholder ("IMG-01 · Hero portrait · 4:5").
 * - IMG-01 with its SVG: the dots, in a box with the same classes and the same 4:5
 *   ratio as the placeholder, so nothing moves when the photo arrives.
 * - IMG-01 without a matching SVG: the build fails and says which command to run.
 *   A photo of Feevol must never ship un-dotted or with the dots of an older photo.
 *
 * The box is as wide as its parent; the parent decides the size.
 */
export async function HeroDotPortrait({ className }: { className?: string }) {
  const portrait = dotPortraitState();
  const { label, alt } = site.hero.portrait;

  if (portrait.state === "none") {
    return (
      <PhotoSlot
        id={PORTRAIT_ID}
        ratio={PORTRAIT_RATIO}
        label={label}
        alt={alt}
        className={className}
      />
    );
  }
  if (portrait.state === "stale") throw new Error(staleMessage(portrait));

  return (
    <div
      className={["relative w-full overflow-hidden bg-board", className].filter(Boolean).join(" ")}
      style={{ aspectRatio: PORTRAIT_RATIO.replace("/", " / ") }}
      data-photo-slot={PORTRAIT_ID}
      data-state="dots"
    >
      {/* Unoptimized: the image optimizer does not process SVG, and has nothing to add. */}
      <Image src={portrait.src} alt={alt} fill unoptimized preload className="object-cover" />
    </div>
  );
}
