import Image from "next/image";

import { ChapterHeading } from "@/components/chapters/ChapterHeading";
import { WorkshopStack } from "@/components/chapters/sharing-what-i-learn/WorkshopStack";
import type { ChapterProps } from "@/components/chapters/types";
import { AgentCursor } from "@/components/ui/AgentCursor";
import { Highlighter } from "@/components/ui/Highlighter";
import { PhotoPrint } from "@/components/ui/PhotoPrint";
import { getChapter } from "@/content/chapters";
import { photos } from "@/content/photos";

const intro = "I speak at events and run my own workshops.";
const workshop = "my own workshop";

const quote = (
  <>
    I want to cultivate the next generation of builders from{" "}
    <Highlighter tone="pink">Mindanao and beyond.</Highlighter>
  </>
);

/** The one photo in the design without a white edge. */
function OnStage() {
  const { src, width, height, alt } = photos["panel-stage"];
  return (
    <Image
      src={src}
      width={width}
      height={height}
      alt={alt}
      sizes="(min-width: 640px) 740px, 92vw"
      draggable={false}
      className="w-full rounded-2xl"
    />
  );
}

export default function SharingWhatILearn({ layout }: ChapterProps) {
  const heading = (
    <ChapterHeading
      chapter="sharingWhatILearn"
      lead="I share what"
      hand="I learn."
      tone="pink"
      layout={layout}
    />
  );

  if (layout === "canvas") {
    return (
      <>
        {heading}
        {/* The design's own frame, so everything inside keeps the design's coordinates. */}
        <div className="absolute top-0" style={{ left: getChapter("sharingWhatILearn").designX }}>
          <p className="absolute top-[267px] w-[506px] text-[28px] leading-10 text-mute">{intro}</p>
          <div className="absolute top-[475px] w-[620px]">
            <WorkshopStack />
            <p className="ml-5 w-max -rotate-2 font-hand text-[42px] leading-none">{workshop}</p>
          </div>
          <figure className="absolute top-[58px] left-[667px] w-[736px] origin-top-left rotate-1">
            <OnStage />
            <figcaption className="mt-5 font-hand text-[42px] leading-none">on stage</figcaption>
          </figure>
          <PhotoPrint
            photo="innovation-cup-portrait"
            sizes="220px"
            rotation={9}
            className="absolute top-[460px] left-[1254px] w-[213px] origin-top-left"
          />
          <p className="absolute top-[736px] left-[644px] w-[575px] font-hand text-[53px] leading-[55px]">
            {quote}
          </p>
          <AgentCursor
            role="community"
            className="absolute top-[805px] left-[1254px] text-[26px]"
          />
        </div>
      </>
    );
  }

  return (
    <div className="space-y-12">
      <div className="space-y-6">
        {heading}
        <p className="max-w-xl text-lg text-mute sm:text-xl">{intro}</p>
      </div>
      <div className="grid gap-12 md:grid-cols-2 md:items-center">
        <div className="max-w-xl">
          <WorkshopStack />
          <p className="mt-2 ml-3 w-max -rotate-2 font-hand text-3xl">{workshop}</p>
        </div>
        <div className="relative max-w-xl pb-12">
          <figure className="rotate-1">
            <OnStage />
            <figcaption className="mt-3 ml-1 font-hand text-3xl">on stage</figcaption>
          </figure>
          <PhotoPrint
            photo="innovation-cup-portrait"
            sizes="180px"
            rotation={9}
            className="absolute right-3 bottom-0 w-[30%]"
          />
        </div>
      </div>
      <div className="flex flex-wrap items-end gap-x-8 gap-y-4">
        <p className="max-w-[13em] font-hand text-[clamp(1.875rem,9vw,2.75rem)] leading-tight">
          {quote}
        </p>
        <AgentCursor role="community" className="text-sm" />
      </div>
    </div>
  );
}
