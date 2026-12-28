import { CommentHint } from "@/components/landing/hero/CommentHint";
import { PortraitChip } from "@/components/landing/hero/PortraitChip";
import { ScaleWords } from "@/components/landing/hero/ScaleWords";
import { CopyEmail } from "@/components/ui/CopyEmail";
import { ExternalLink } from "@/components/ui/ExternalLink";
import { Pill } from "@/components/ui/Pill";
import { site } from "@/content/site";

/**
 * Sized by the window's height too, so the question box and its tabs are on the first screen.
 * "that's me!" reaches up to the fifth row of dots, 108px down, or less far down in a short window.
 * The headline's pieces are placed in em and %, so the whole drawing scales with its font.
 */
export function Hero() {
  return (
    <div className="px-4 text-center">
      <h1
        aria-label={site.tagline}
        className="pt-[min(3rem+0.75em,max(3.25rem,100svh-44.5rem))] text-[min(14vw,4rem)] leading-[1.15] tracking-tighter whitespace-nowrap sm:pt-[min(2.75rem+0.75em,max(3.5rem,62svh-20.4rem))] sm:text-[min(9.6vw,5.75rem,11.8svh)]"
      >
        <span className="block enter">
          I design <PortraitChip /> <br className="sm:hidden" />
          solutions
        </span>
        <ScaleWords>that scale.</ScaleWords>
      </h1>

      <p className="mt-16 enter text-lg leading-snug font-semibold tracking-tight text-balance [--delay:260ms] sm:mt-13 sm:text-2xl">
        {site.intro}
      </p>
      <p className="mt-2.5 flex enter flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-base text-mute [--delay:330ms] sm:text-lg">
        <span className="whitespace-nowrap">
          Also a{" "}
          <span data-feevol className="ml-1.5 inline-block">
            <Pill tone="tomato">Solutions Builder</Pill>
          </span>
        </span>{" "}
        <span className="whitespace-nowrap">
          and a{" "}
          <span data-feevol className="ml-1.5 inline-block">
            <Pill tone="sky">Tech Community Builder</Pill>
          </span>
        </span>
      </p>
      <div className="mt-3 flex enter flex-wrap items-center justify-center gap-x-8 text-base text-mute [--delay:380ms] sm:mt-[clamp(0.5rem,6.7svh-2.1rem,1.5rem)] sm:gap-x-9 sm:text-lg">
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
