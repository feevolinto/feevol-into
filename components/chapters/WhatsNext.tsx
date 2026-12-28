import { ChapterHeading } from "@/components/chapters/ChapterHeading";
import type { ChapterProps } from "@/components/chapters/types";
import { ContactLinks } from "@/components/chapters/whats-next/ContactLinks";
import { IdeaBox } from "@/components/chapters/whats-next/IdeaBox";
import { getChapter } from "@/content/chapters";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";
import { type AgentRole, agentRoles, toneFill } from "@/lib/tone";

const intro = "Leave a comment or send me the idea, even if it’s half done.";

/** Positions are the design's, and only used on the canvas. */
const agents: { role: AgentRole; at: { left: number; top: number }; stacked: string }[] = [
  { role: "designer", at: { left: 23, top: 460 }, stacked: "ml-0" },
  { role: "engineer", at: { left: 219, top: 541 }, stacked: "ml-28" },
  { role: "solutions", at: { left: 69, top: 656 }, stacked: "ml-4" },
  { role: "community", at: { left: 334, top: 736 }, stacked: "ml-16" },
];

export default function WhatsNext({ layout }: ChapterProps) {
  const canvas = layout === "canvas";
  const heading = (
    <ChapterHeading
      chapter="whatsNext"
      lead="What are we"
      hand="building next?"
      tone="sky"
      layout={layout}
    />
  );
  const roles = (
    <ul className={canvas ? "text-[23px]" : "mt-12 text-lg"}>
      {agents.map(({ role, at, stacked }) => (
        <li
          key={role}
          className={cn("w-fit", canvas ? "absolute" : stacked)}
          style={canvas ? at : undefined}
        >
          <span
            className={cn(
              "inline-block rounded-[0.7em] px-[0.75em] py-[0.3em] leading-snug font-semibold whitespace-nowrap",
              toneFill[agentRoles[role].tone],
            )}
          >
            {agentRoles[role].name}
          </span>
        </li>
      ))}
    </ul>
  );

  if (canvas) {
    return (
      <>
        {heading}
        <div className="absolute top-0" style={{ left: getChapter("whatsNext").designX }}>
          <p className="absolute top-[271px] left-0 w-[483px] text-[26px] leading-[39px] text-mute">
            {intro}
          </p>
          <Wire />
          <IdeaBox className="absolute top-[35px] left-[725px] h-[380px] w-[713px]" />
          <ContactLinks className="absolute top-[483px] left-[725px] w-[720px] text-[23px]" />
          <p className="absolute top-[587px] left-[725px] text-2xl whitespace-nowrap text-mute">
            {site.signOff}
          </p>
          {roles}
          <p className="absolute top-[863px] left-[23px] -rotate-1 font-hand text-[58px] leading-none whitespace-nowrap">
            that’s all four of me
          </p>
        </div>
      </>
    );
  }

  return (
    <div className="grid gap-x-12 gap-y-10 lg:grid-cols-2">
      <div>
        {heading}
        <p className="mt-6 max-w-md text-lg text-mute">{intro}</p>
      </div>
      <div className="min-w-0 lg:row-span-2">
        <IdeaBox />
        <ContactLinks className="mt-8" />
        <p className="mt-8 text-mute">{site.signOff}</p>
      </div>
      <div>
        {roles}
        <p className="mt-8 -rotate-1 font-hand text-4xl">that’s all four of me</p>
      </div>
    </div>
  );
}

/** Joins the invitation to the message box. */
function Wire() {
  return (
    <svg
      viewBox="518 230 207 161"
      fill="none"
      stroke="currentColor"
      strokeWidth={3}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className="pointer-events-none absolute top-[230px] left-[518px] h-[161px] w-[207px]"
    >
      <circle cx="562" cy="344" r="6" />
      <path d="M568 344C617 343 617 279 677 276M665 265l13 11-11 12" />
    </svg>
  );
}
