import { ChapterHeading } from "@/components/chapters/ChapterHeading";
import type { ChapterProps } from "@/components/chapters/types";
import { IdCard } from "@/components/chapters/up-for-cs/IdCard";
import { PlayHint } from "@/components/chapters/where-it-started/PlayHint";
import { AgentCursor } from "@/components/ui/AgentCursor";
import { PhotoPrint } from "@/components/ui/PhotoPrint";
import { getChapter } from "@/content/chapters";
import { projects } from "@/content/projects";
import { cn } from "@/lib/cn";

const siyasat = projects.find(({ id }) => id === "siyasat")!;

export default function UpForCs({ layout }: ChapterProps) {
  const canvas = layout === "canvas";
  const { designX } = getChapter("upForCs");

  /** Puts a piece where the design has it. When stacked, the page flow does. */
  function at(left: number, top: number, width?: number) {
    return canvas
      ? ({ position: "absolute", left: designX + left, top, width } as const)
      : undefined;
  }

  return (
    <div className={cn(!canvas && "grid gap-x-12 gap-y-14 md:grid-cols-2 md:items-center")}>
      <div>
        <ChapterHeading
          chapter="upForCs"
          lead="Then I went to"
          hand="UP for CS."
          tone="tomato"
          size={92}
          layout={layout}
        />
        <p
          className={cn(
            "text-mute",
            canvas ? "text-[26px] leading-[38px]" : "mt-8 text-lg sm:text-xl",
          )}
          style={at(0, 255, 517)}
        >
          I went to the University of the Philippines to study Computer Science.
        </p>
        <h3
          className={cn(
            "font-semibold tracking-tight",
            canvas ? "text-[26px] leading-[38px]" : "mt-8 text-xl sm:text-2xl",
          )}
          style={at(0, 356)}
        >
          {siyasat.name}
        </h3>
        <p
          className={cn("text-mute", canvas ? "text-[22px] leading-8" : "mt-2 sm:text-lg")}
          style={at(0, 399, 517)}
        >
          {siyasat.summary}
        </p>
      </div>

      <div className={cn(!canvas && "mx-auto w-full max-w-72")}>
        {/* The card's top is at 88; the lanyard hangs 288 above it. */}
        <div style={at(660, -200, 385)}>
          <IdCard />
        </div>
        <div aria-hidden style={at(702, 697)}>
          <PlayHint
            rotation={2}
            className={cn("hidden motion-safe:pointer-fine:flex", !canvas && "mt-8")}
          >
            hover to tilt me
          </PlayHint>
        </div>
      </div>

      <div style={at(0, 564, 473)}>
        <PhotoPrint
          photo="siyasat-team"
          caption="us presenting Siyasat"
          rotation={-2}
          sizes="(min-width: 768px) 473px, 95vw"
          className={canvas ? "origin-top-left text-[29px]" : "text-xl"}
        />
      </div>
      <div className={cn(!canvas && "mx-auto w-3/5 max-w-60")} style={at(1100, 165, 275)}>
        <PhotoPrint
          photo="siyasat-poster"
          frame="print"
          caption="the poster"
          rotation={4}
          sizes="251px"
          className={canvas ? "origin-top-left text-[25px]" : "text-xl"}
        />
      </div>
      {canvas && <AgentCursor role="engineer" className="text-[23px]" style={at(1089, 671)} />}
    </div>
  );
}
