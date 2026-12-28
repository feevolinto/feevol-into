import { CommentHint } from "@/components/landing/hero/CommentHint";
import { PortraitChip } from "@/components/landing/hero/PortraitChip";
import { AgentCursor } from "@/components/ui/AgentCursor";
import { CopyEmail } from "@/components/ui/CopyEmail";
import { ExternalLink } from "@/components/ui/ExternalLink";
import { Pill } from "@/components/ui/Pill";
import { SelectionBox } from "@/components/ui/SelectionBox";
import { site } from "@/content/site";

/** The headline's pieces are placed in em and %, so the whole drawing scales with its font. */
export function Hero() {
  return (
    <div className="px-4 pt-20 text-center sm:pt-31">
      <h1
        aria-label={site.tagline}
        className="text-[min(16.5vw,5rem)] leading-[1.2] tracking-tighter whitespace-nowrap sm:text-[min(9.6vw,7.6rem)]"
      >
        <span className="block">
          I design <PortraitChip /> <br className="sm:hidden" />
          solutions
        </span>
        <SelectionBox className="px-[0.12em]">
          that scale.
          <span
            aria-hidden
            className="absolute -inset-x-[0.19em] top-0 -bottom-[0.17em] border-2 border-dashed border-blue"
          />
          <span
            aria-hidden
            className="absolute -inset-x-[0.4em] top-0 -bottom-[0.37em] border-2 border-dashed border-blue"
          />
          <AgentCursor
            role="engineer"
            className="absolute top-[128%] -left-[10%] text-sm lg:top-1/2 lg:-left-[30%] lg:text-base"
          />
          <AgentCursor
            role="designer"
            className="absolute top-[120%] left-[68%] text-sm lg:top-[104%] lg:left-[104.5%] lg:text-base"
          />
        </SelectionBox>
      </h1>

      <p className="mt-22 text-xl font-semibold tracking-tight text-balance sm:text-[1.75rem]">
        {site.intro}
      </p>
      <p className="mt-5 flex flex-wrap items-center justify-center gap-x-3 gap-y-2 text-lg text-mute sm:text-xl">
        <span className="whitespace-nowrap">
          Also a{" "}
          <Pill tone="tomato" className="ml-1.5">
            Solutions Builder
          </Pill>
        </span>{" "}
        <span className="whitespace-nowrap">
          and a{" "}
          <Pill tone="sky" className="ml-1.5">
            Tech Community Builder
          </Pill>
        </span>
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-x-8 text-lg text-mute sm:gap-x-10 sm:text-xl">
        <ExternalLink href={site.github} className="text-fg">
          GitHub
        </ExternalLink>
        <ExternalLink href={site.linkedin} className="text-fg">
          LinkedIn
        </ExternalLink>
        <CopyEmail />
        <CommentHint />
      </div>
    </div>
  );
}
