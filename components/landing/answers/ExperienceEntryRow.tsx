import type { ExperienceEntry } from "@/content/experience";
import { ToolLogo } from "@/components/landing/answers/ToolLogo";
import { rowId } from "@/components/landing/showEntry";
import { Todo } from "@/components/ui/Todo";
import { tools } from "@/content/tools";
import { cn } from "@/lib/cn";
import { isShown } from "@/lib/todo";

type ExperienceEntryRowProps = {
  entry: ExperienceEntry;
  selected: boolean;
  /** Left out when the entry has no picture to show. */
  onSelect?: () => void;
};

const row =
  "flex min-h-19 w-full flex-wrap items-center justify-between gap-x-6 gap-y-1 rounded-2xl px-3 py-2.5 text-left lg:flex-nowrap lg:px-5";

/** One commit on the branch. Its dot sits 38px down, where the row before it ends its line. */
export function ExperienceEntryRow({ entry, selected, onSelect }: ExperienceEntryRowProps) {
  const text = (
    <>
      <span className="min-w-0">
        <span className="block text-lg leading-snug font-semibold tracking-[-0.01em] lg:text-[1.625rem] lg:leading-8">
          <Todo value={entry.title} />
        </span>
        <span className="block leading-snug text-mute lg:text-lg lg:leading-6">
          <Todo value={entry.org} />
        </span>
        {entry.summary && isShown(entry.summary) && (
          <span className="mt-1 block leading-snug text-mute">
            <Todo value={entry.summary} />
          </span>
        )}
        {entry.tools && (
          <span className="mt-2 flex flex-wrap gap-3 text-lg lg:text-xl">
            {entry.tools.map((id) => (
              <span key={id} title={tools[id].name}>
                <ToolLogo id={id} />
                <span className="sr-only">{tools[id].name}</span>
              </span>
            ))}
          </span>
        )}
      </span>
      {isShown(entry.date) && (
        <span className="shrink-0 font-code text-mute lg:text-lg">
          <Todo value={entry.date} />
        </span>
      )}
    </>
  );

  return (
    <li className="group/entry relative pb-1 pl-(--inset)">
      <span
        aria-hidden
        className="absolute top-[38px] left-(--branch) h-full w-1 -translate-x-1/2 bg-(--tone) group-last/entry:hidden"
      />
      <svg
        aria-hidden
        viewBox="0 0 52 84"
        preserveAspectRatio="none"
        className="absolute top-[38px] left-(--trunk) hidden h-[calc(100%+4px)] w-[calc(var(--branch)-var(--trunk))] overflow-visible group-last/entry:block"
      >
        <path
          d="M52 0C52 44 0 30 0 84"
          fill="none"
          stroke="var(--tone)"
          strokeWidth={4}
          vectorEffect="non-scaling-stroke"
        />
      </svg>
      <span
        aria-hidden
        className={cn(
          "absolute top-[38px] left-(--branch) -translate-1/2 rounded-full border-4 border-(--tone) transition-colors",
          selected ? "size-6 bg-(--tone)" : "size-5 bg-bg",
        )}
      />
      {onSelect ? (
        <button
          id={rowId(entry.id)}
          data-feevol="hover"
          type="button"
          aria-pressed={selected}
          onClick={onSelect}
          className={cn(
            row,
            "transition active:scale-97",
            selected ? "bg-raise" : "pointer-fine:hover:bg-raise/50",
          )}
        >
          {text}
        </button>
      ) : (
        <div className={row}>{text}</div>
      )}
    </li>
  );
}
