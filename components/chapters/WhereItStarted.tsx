import { ChapterHeading } from "@/components/chapters/ChapterHeading";
import type { ChapterProps } from "@/components/chapters/types";
import { NightSlider } from "@/components/chapters/where-it-started/NightSlider";
import { AgentCursor } from "@/components/ui/AgentCursor";
import { CheckIcon } from "@/components/ui/icons";
import { PhotoPrint } from "@/components/ui/PhotoPrint";
import { Pill } from "@/components/ui/Pill";
import { getChapter } from "@/content/chapters";
import { cn } from "@/lib/cn";

const firsts = ["first tech event", "first code", "first solution"];

export default function WhereItStarted({ layout }: ChapterProps) {
  const canvas = layout === "canvas";
  const { designX } = getChapter("whereItStarted");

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
          chapter="whereItStarted"
          lead="It started with"
          hand="a hackathon."
          tone="sky"
          layout={layout}
        />
        <p
          className={cn("text-mute", canvas ? "text-[28px] leading-10" : "mt-8 text-lg sm:text-xl")}
          style={at(0, 267, 545)}
        >
          NASA Space Apps Challenge Valencia was my first tech event. It’s where I wrote my first
          code and built my first solution.
        </p>
        <p className={canvas ? "text-[25px]" : "mt-6 text-lg"} style={at(0, 451)}>
          <Pill tone="pink">Product designer</Pill>
        </p>
        <ul
          className={cn(
            "font-hand leading-none",
            canvas ? "space-y-[18px] text-[53px]" : "mt-6 space-y-2 text-4xl",
          )}
          style={at(3, 545)}
        >
          {firsts.map((first) => (
            <li key={first} className="flex items-center gap-[0.35em]">
              <CheckIcon className="size-[0.8em] stroke-3 text-lime light:text-fg" />
              {first}
            </li>
          ))}
        </ul>
      </div>

      <div style={at(644, 4, 738)}>
        <NightSlider />
      </div>

      <p
        className={cn("flex items-baseline gap-[0.15em]", canvas ? "text-[168px]" : "text-8xl")}
        style={at(0, 790)}
      >
        <span className="leading-none font-bold tracking-tighter">0</span>{" "}
        <span className="-rotate-1 font-hand text-[0.35em] leading-none whitespace-nowrap">
          hours of sleep
        </span>
      </p>

      <div className={cn(!canvas && "flex items-start justify-center gap-4 sm:gap-6")}>
        <div className={cn(!canvas && "mt-4 min-w-0 flex-[1.17]")} style={at(552, 595, 391)}>
          <PhotoPrint
            photo="hackathon-team"
            frame="print"
            caption="my team"
            rotation={-3}
            sizes="(min-width: 768px) 367px, 50vw"
            className={canvas ? "origin-top-left text-[29px]" : "text-[13px] sm:text-xl"}
          />
        </div>
        <div className={cn(!canvas && "min-w-0 flex-1")} style={at(955, 565, 334)}>
          <PhotoPrint
            photo="hackathon-product"
            frame="print"
            caption="me + our product"
            rotation={canvas ? 6 : 4}
            sizes="(min-width: 768px) 310px, 45vw"
            className={canvas ? "origin-top-left text-[29px]" : "text-[13px] sm:text-xl"}
          />
        </div>
      </div>
      {canvas && <AgentCursor role="designer" className="text-2xl" style={at(690, 945)} />}
    </div>
  );
}
