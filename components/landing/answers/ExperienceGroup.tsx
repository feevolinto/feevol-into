import { type CSSProperties, useEffect, useId, useRef, useState } from "react";

import { CertificateCard } from "@/components/landing/answers/CertificateCard";
import { CrossFade } from "@/components/landing/answers/CrossFade";
import { ExperienceEntryRow } from "@/components/landing/answers/ExperienceEntryRow";
import { useShowEntry } from "@/components/landing/showEntry";
import { PhotoPrint } from "@/components/ui/PhotoPrint";
import type { ExperienceEntry, ExperienceGroup as Group } from "@/content/experience";
import { cn } from "@/lib/cn";
import { toneVar } from "@/lib/tone";

/** The entry whose picture shows first, where that is not the group's first picture. */
const leadEntry: Partial<Record<Group["id"], string>> = {
  community: "community-day",
  competitions: "ai-hackathon",
};

function getPicture(entry: ExperienceEntry) {
  if (!entry.photo) return null;
  return (
    <PhotoPrint
      photo={entry.photo}
      caption={entry.caption}
      rotation={-2}
      sizes="(min-width: 1024px) 424px, 90vw"
      className="text-xl lg:text-2xl"
      imageClassName="aspect-[3/2]"
    />
  );
}

/** By then a certificate that was asked for has scrolled into view, so it is seen turning round. */
const TURN_MS = 800;

type ExperienceGroupProps = {
  group: Group;
  open: boolean;
  onToggle: (heading: HTMLElement) => void;
};

export function ExperienceGroup({ group, open, onToggle }: ExperienceGroupProps) {
  const panelId = useId();
  const panel = useRef<HTMLDivElement>(null);
  const wasOpen = useRef(open);
  /** The certificate that is turned round. */
  const [turned, setTurned] = useState<string>();
  const turning = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(turning.current), []);

  function turn(entryId: string) {
    clearTimeout(turning.current);
    setTurned(turned === entryId ? undefined : entryId);
  }

  const pictures = group.entries.flatMap((entry) => {
    const content = entry.certificate ? (
      <CertificateCard entry={entry} turned={turned === entry.id} onTurn={() => turn(entry.id)} />
    ) : (
      getPicture(entry)
    );
    return content ? [{ id: entry.id, content }] : [];
  });
  const [selected, setSelected] = useState(leadEntry[group.id] ?? pictures[0]?.id);

  useShowEntry((entryId) => {
    const entry = group.entries.find(({ id }) => id === entryId);
    if (!entry) return;
    clearTimeout(turning.current);
    setSelected(entryId);
    setTurned(undefined);
    if (entry.certificate) turning.current = setTimeout(() => setTurned(entryId), TURN_MS);
  });

  /** Pressing the entry that is already up turns its certificate, as pressing the card does. */
  function select(entry: ExperienceEntry) {
    clearTimeout(turning.current);
    const turns = entry.certificate && entry.id === selected && turned !== entry.id;
    setTurned(turns ? entry.id : undefined);
    setSelected(entry.id);
  }

  // Not @starting-style: that would also run each time the landing shows this tab.
  useEffect(() => {
    if (open && !wasOpen.current) {
      panel.current?.animate({ opacity: [0, 1] }, { duration: 200, easing: "ease-out" });
    }
    wasOpen.current = open;
  }, [open]);

  return (
    <div className="relative" style={{ "--tone": toneVar(group.tone) } as CSSProperties}>
      <h2 className="text-3xl sm:text-4xl lg:text-[3.25rem]">
        <button
          data-feevol="hover"
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={(event) => onToggle(event.currentTarget)}
          className={cn(
            "group flex min-h-(--row) w-full items-center gap-6 pr-1 pl-(--heading) text-left leading-none transition-colors lg:pr-3",
            open ? "text-fg" : "text-mute pointer-fine:hover:text-fg",
          )}
        >
          <span className="transition-transform group-active:scale-97">{group.label}</span>
          {!open && (
            <span aria-hidden className="mt-2 flex gap-3 max-sm:hidden">
              {group.entries.map(({ id }) => (
                <span key={id} className="size-3.5 rounded-full border-3 border-(--tone)" />
              ))}
            </span>
          )}
          <svg
            aria-hidden
            viewBox="0 0 20 20"
            className="ml-auto size-5 shrink-0"
            stroke="currentColor"
            strokeWidth={3.5}
          >
            <path d={open ? "M1 10h18" : "M1 10h18M10 1v18"} />
          </svg>
        </button>
      </h2>

      <div
        ref={panel}
        id={panelId}
        hidden={!open}
        className={cn(
          "relative",
          pictures.length > 0 &&
            "lg:grid lg:grid-cols-[minmax(0,1.78fr)_minmax(0,1fr)] lg:gap-11 lg:pr-14",
        )}
      >
        <svg
          aria-hidden
          viewBox="0 0 52 98"
          preserveAspectRatio="none"
          className="absolute top-[calc(var(--row)/-2)] left-(--trunk) h-[calc(var(--row)/2+50px)] w-[calc(var(--branch)-var(--trunk))] overflow-visible"
        >
          <path
            d="M0 0C0 54 52 38 52 98"
            fill="none"
            stroke="var(--tone)"
            strokeWidth={4}
            vectorEffect="non-scaling-stroke"
          />
        </svg>
        <ul className="pt-3 pb-[42px]">
          {group.entries.map((entry) => (
            <ExperienceEntryRow
              key={entry.id}
              entry={entry}
              selected={entry.id === selected}
              onSelect={
                pictures.some(({ id }) => id === entry.id) ? () => select(entry) : undefined
              }
            />
          ))}
        </ul>
        {pictures.length > 0 && (
          <div className="relative max-w-md pb-8 pl-(--inset) lg:-mt-14 lg:max-w-none lg:pb-4 lg:pl-0">
            <CrossFade active={selected} items={pictures} />
          </div>
        )}
      </div>

      <span
        aria-hidden
        className="absolute top-[calc(var(--row)/2)] left-(--trunk) size-5 -translate-1/2 rounded-full bg-(--tone) lg:size-6"
      />
    </div>
  );
}
