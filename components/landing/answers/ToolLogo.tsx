import Image from "next/image";

import { type ToolId, getTool } from "@/content/tools";
import { cn } from "@/lib/cn";

/** Decorative: the tool's name stands next to it. Sized by the font. */
export function ToolLogo({ id }: { id: ToolId }) {
  const { logo } = getTool(id);
  if (logo) {
    const mask = `url(/logos/${id}.svg) center / contain no-repeat`;
    return (
      <span
        aria-hidden
        className={cn(
          "block h-[1.25em] shrink-0 bg-fg",
          logo === "wordmark" ? "w-[5em]" : "w-[1.25em]",
        )}
        style={{ mask }}
      />
    );
  }
  const image = "size-[1.25em] shrink-0";
  if (id !== "aws") return <Logo src={id} className={image} />;
  // Its letters are dark on light and light on dark.
  return (
    <>
      <Logo src="aws-dark" className={cn(image, "light:hidden")} />
      <Logo src="aws" className={cn(image, "not-light:hidden")} />
    </>
  );
}

function Logo({ src, className }: { src: string; className: string }) {
  // Not lazy: in the loop a logo would pop in as it slides into view.
  return (
    <Image
      src={`/logos/${src}.svg`}
      width={32}
      height={32}
      alt=""
      loading="eager"
      className={className}
    />
  );
}
