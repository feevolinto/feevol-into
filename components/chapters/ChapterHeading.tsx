import type { ChapterProps } from "@/components/chapters/types";
import { Highlighter } from "@/components/ui/Highlighter";
import { type ChapterId, getChapter } from "@/content/chapters";
import { cn } from "@/lib/cn";
import type { Tone } from "@/lib/tone";

type ChapterHeadingProps = {
  chapter: ChapterId;
  /** The first line, in the sans serif. */
  lead: string;
  /** The second line, handwritten and highlighted. */
  hand: string;
  /** The highlighter, which is not always the chapter's own colour. */
  tone: Tone;
  /** Size of the first line on the canvas, in world units. */
  size?: number;
  layout: ChapterProps["layout"];
};

/** The chapter's h2, with the id its section is labelled by. On the canvas it sits top left. */
export function ChapterHeading({ chapter, lead, hand, tone, size, layout }: ChapterHeadingProps) {
  const { slug, designX } = getChapter(chapter);
  const canvas = layout === "canvas";
  return (
    <h2
      data-feevol="beside"
      id={`${slug}-heading`}
      className={cn(
        "enter-view leading-none whitespace-nowrap",
        canvas ? "absolute top-0" : "w-fit " + "text-[clamp(2.5rem,9vw,4rem)]",
      )}
      style={canvas ? { left: designX, fontSize: size ?? 97 } : undefined}
    >
      <span className="block">{lead} </span>
      <Highlighter tone={tone} className="mt-[0.05em] text-[1.4em]">
        {hand}
      </Highlighter>
    </h2>
  );
}
