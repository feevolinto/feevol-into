import { AgentCursor } from "@/components/ui/AgentCursor";
import { SelectionBox } from "@/components/ui/SelectionBox";
import { site } from "@/content/site";

/**
 * Covers the page while it opens: the tagline, its last words dragged up to size, and the name.
 * introScript shows it and takes it away. Hidden from screen readers, the page below says it all.
 */
export function Intro() {
  return (
    <div
      aria-hidden
      className="intro-screen fixed inset-0 z-50 place-content-center overflow-hidden bg-bg dot-grid px-4 text-center"
    >
      <p className="text-[min(12vw,4rem)] leading-[1.15] font-bold tracking-tighter whitespace-nowrap sm:text-[min(9.6vw,5.75rem,11.8svh)]">
        <span className="inline-block enter [--delay:100ms]">I design</span>{" "}
        <span className="inline-block enter [--delay:200ms]">solutions</span>
        <br />
        <span className="relative inline-block">
          <span className="block origin-top intro-grow">
            <SelectionBox className="px-[0.12em]">that scale.</SelectionBox>
          </span>
          <span className="absolute inset-0 intro-pull">
            <AgentCursor
              role="designer"
              still
              className="absolute top-full left-full text-sm lg:text-base max-sm:[&_[data-name]]:-ml-[4em]"
            />
          </span>
        </span>
      </p>
      <p className="mt-10 enter text-base font-semibold text-mute [--delay:1350ms] [--from-y:0.75rem] sm:text-lg">
        {site.name}
      </p>
    </div>
  );
}
