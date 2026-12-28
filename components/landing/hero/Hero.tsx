import { CommentHint } from "@/components/landing/hero/CommentHint";
import { PortraitChip } from "@/components/landing/hero/PortraitChip";
import { ScaleWords } from "@/components/landing/hero/ScaleWords";
import { CopyEmail } from "@/components/ui/CopyEmail";
import { ExternalLink } from "@/components/ui/ExternalLink";
import { Pill } from "@/components/ui/Pill";
import { site } from "@/content/site";

/**
 * Sized by the window's height too, so the question box and its tabs are on the first screen.
 * The headline's pieces are placed in em and %, so the whole drawing scales with its font.
 */
export function Hero() {
  return (
    <div className="px-4 pt-[clamp(3.25rem,100svh-44.5rem,4.75rem)] text-center sm:pt-[clamp(3.5rem,50svh-15.6rem,9.75rem)]">
      <h1
        aria-label={site.tagline}
        className="text-[min(14vw,4rem)] leading-[1.15] tracking-tighter whitespace-nowrap sm:text-[min(9.6vw,5.75rem,11.8svh)]"
      >
        <span className="block enter">
          I design <PortraitChip /> <br className="sm:hidden" />
          solutions
        </span>
        <ScaleWords>that scale.</ScaleWords>
      </h1>

      <p className="mt-16 enter text-lg leading-snug font-semibold tracking-tight text-balance [--delay:260ms] sm:mt-13 sm:text-2xl">
        <span data-feevol className="inline-block">
          {site.intro}
        </span>
      </p>
      <p className="mt-2.5 flex enter flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-base text-mute [--delay:330ms] sm:text-lg">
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
      <div className="mt-1 flex enter flex-wrap items-center justify-center gap-x-8 text-base text-mute [--delay:380ms] sm:mt-2 sm:gap-x-9 sm:text-lg">
        <ExternalLink href={site.github} className="text-fg">
          GitHub
        </ExternalLink>
        <ExternalLink href={site.linkedin} className="text-fg">
          LinkedIn
        </ExternalLink>
        <CopyEmail />
        {/* On phones "Say hi" in the navigation does this. */}
        <span className="max-sm:hidden">
          <CommentHint />
        </span>
      </div>
    </div>
  );
}
