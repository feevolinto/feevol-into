import Image from "next/image";

import { cardId } from "@/components/landing/showEntry";
import { photos } from "@/content/photos";
import type { ExperienceEntry } from "@/content/experience";
import { site } from "@/content/site";
import { Todo } from "@/components/ui/Todo";
import { cn } from "@/lib/cn";

/** The card is small, so a long name is shortened the way the badge does it. */
const shortNames: Record<string, { org: string; title: string }> = {
  "cloud-practitioner": { org: "AWS", title: "Cloud Practitioner" },
};

type CertificateCardProps = {
  entry: ExperienceEntry;
  turned: boolean;
  onTurn: () => void;
};

const face = "absolute inset-0 overflow-hidden rounded-3xl backface-hidden";

/** Pressed, it turns round to the certificate itself. */
export function CertificateCard({ entry, turned, onTurn }: CertificateCardProps) {
  const { org, title } = shortNames[entry.id] ?? entry;
  const badge = entry.photo && photos[entry.photo];
  const certificate = entry.certificate && photos[entry.certificate];
  return (
    <button
      id={cardId(entry.id)}
      data-feevol="hover"
      type="button"
      aria-label={turned ? "Turn the card back" : "Show the certificate"}
      onClick={onTurn}
      className="group block aspect-[1280/979] w-full max-w-112 -rotate-2 rounded-3xl text-left text-ink transition-[scale] perspective-distant active:scale-97"
    >
      <span
        className={cn(
          "relative block size-full rounded-3xl shadow-lg shadow-ink/25 transform-3d motion-safe:transition-transform motion-safe:duration-700 motion-safe:ease-move",
          turned
            ? "rotate-y-180 motion-safe:group-hover:rotate-y-172"
            : "motion-safe:group-hover:rotate-y-8",
        )}
      >
        <span
          aria-hidden={turned}
          className={cn(
            face,
            "flex flex-col justify-between gap-2 bg-[linear-gradient(var(--color-sky)_1rem,white_1rem)] px-5 pt-8 pb-6 sm:px-8",
          )}
        >
          <span className="flex items-center gap-4 text-lg sm:text-xl">
            {badge && (
              <Image
                src={badge.src}
                width={badge.width}
                height={badge.height}
                alt={badge.alt}
                sizes="96px"
                className="-ml-2 w-18 drop-shadow-md sm:w-24"
              />
            )}
            <Todo value={org} />
            <svg
              aria-hidden
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.25}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="ml-auto size-6 self-start"
            >
              <path d="M20 12a8 8 0 1 1-2.6-5.9M20 3v5h-5" />
            </svg>
          </span>
          <span className="block">
            <span className="block text-xl font-bold tracking-tight min-[24rem]:text-2xl sm:text-3xl xl:text-4xl">
              <Todo value={title} />
            </span>
            <span className="mt-2 block text-lg sm:text-xl">{site.name}</span>
          </span>
        </span>
        {certificate && (
          <span aria-hidden={!turned} className={cn(face, "rotate-y-180")}>
            <Image
              src={certificate.src}
              alt={certificate.alt}
              fill
              sizes="(min-width: 28rem) 28rem, 100vw"
              className="object-cover"
            />
          </span>
        )}
      </span>
    </button>
  );
}
