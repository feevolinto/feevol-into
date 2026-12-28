import type { ReactNode } from "react";

import { ArrowUpRightIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

type ExternalLinkProps = { href: string; className?: string; children: ReactNode };

/** An underlined link to another site. It opens a new tab and says so to screen readers. */
export function ExternalLink({ href, className, children }: ExternalLinkProps) {
  return (
    <a
      data-feevol="hover"
      href={href}
      target="_blank"
      rel="noopener"
      className={cn("group inline-flex min-h-11 items-center gap-[0.4em] font-semibold", className)}
    >
      <span className="underline decoration-1 underline-offset-4 group-hover:decoration-2">
        {children}
      </span>
      <ArrowUpRightIcon className="shrink-0 text-mute transition-colors group-hover:text-fg" />
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}
