import { ChapterHeading } from "@/components/chapters/ChapterHeading";
import { Server } from "@/components/chapters/growing-builders/Server";
import type { ChapterProps } from "@/components/chapters/types";
import { getChapter } from "@/content/chapters";

const intro =
  "I led AWS SBG UP Mindanao, running workshops and giving talks to cultivate builders. Along the way, I kept working with AWS cloud and AI technologies.";
const members = "980+ members";
const events = "25+ events";
const communityDay = "400+ people at AWS Student Community Day Mindanao";

export default function GrowingBuilders({ layout, built }: ChapterProps) {
  const heading = (
    <ChapterHeading
      chapter="growingBuilders"
      lead="Then I grew"
      hand="builders."
      tone="lime"
      size={92}
      layout={layout}
    />
  );

  if (layout === "canvas") {
    return (
      <>
        {heading}
        {/* The design's own frame, so everything inside keeps the design's coordinates. */}
        <div className="absolute top-0" style={{ left: getChapter("growingBuilders").designX }}>
          <p className="absolute top-[251px] w-[405px] text-[24px] leading-[34px] text-mute">
            {intro}
          </p>
          <p className="absolute top-[517px] text-[48px] leading-[58px] font-bold tracking-tight whitespace-nowrap">
            {members}
          </p>
          <p className="absolute top-[592px] text-[26px] leading-[37px] font-semibold whitespace-nowrap">
            {events}
          </p>
          <p className="absolute top-[631px] w-[374px] text-[23px] leading-8 text-mute">
            {communityDay}
          </p>
          <Server layout="canvas" built={built} />
        </div>
      </>
    );
  }

  return (
    <div className="space-y-12">
      <div className="space-y-6">
        {heading}
        <p className="max-w-xl text-lg text-mute sm:text-xl">{intro}</p>
        <div>
          <p className="text-4xl font-bold tracking-tight">{members}</p>
          <p className="mt-3 text-lg font-semibold">{events}</p>
          <p className="text-mute">{communityDay}</p>
        </div>
      </div>
      <Server layout="stacked" built={built} />
    </div>
  );
}
