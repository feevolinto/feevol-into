import { CopyEmail } from "@/components/ui/CopyEmail";
import { ExternalLink } from "@/components/ui/ExternalLink";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";

const pill =
  "min-h-[58px] rounded-full bg-raise px-[25px] transition-transform active:scale-97 [&>span]:no-underline";

export function ContactLinks({ className }: { className?: string }) {
  return (
    <div className={cn("flex flex-wrap gap-4", className)}>
      {/* The copy button's hover colour is the page's text colour, which is this pill's fill. */}
      <CopyEmail className="min-h-[58px] rounded-full bg-fg pr-2 pl-[25px] font-semibold text-bg [&_button]:hover:text-bg" />
      <ExternalLink href={site.github} className={pill}>
        GitHub
      </ExternalLink>
      <ExternalLink href={site.linkedin} className={pill}>
        LinkedIn
      </ExternalLink>
    </div>
  );
}
