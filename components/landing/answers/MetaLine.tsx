import { ArrowUpRightIcon } from "@/components/ui/icons";
import { cn } from "@/lib/cn";

type MetaLineProps = { items: (string | undefined)[]; arrow?: boolean; className?: string };

/** Facts with dots between them. Each dot hangs to the left, so one that starts a line is clipped. */
export function MetaLine({ items, arrow, className }: MetaLineProps) {
  const facts = items.filter(Boolean);
  return (
    <p className={cn("overflow-x-clip", className)}>
      <span className="-ml-4 flex flex-wrap">
        {facts.map((fact, index) => (
          <span
            key={fact}
            className="relative pl-4 before:absolute before:left-0 before:w-4 before:text-center before:content-['·']"
          >
            {fact}
            {arrow && index === facts.length - 1 && <ArrowUpRightIcon className="ml-2 inline" />}
          </span>
        ))}
      </span>
    </p>
  );
}
