import Image from "next/image";

import { photos } from "@/content/photos";
import type { ExperienceEntry } from "@/content/experience";
import { site } from "@/content/site";
import { Todo } from "@/components/ui/Todo";

/** The card is small, so a long name is shortened the way the badge does it. */
const shortNames: Record<string, { org: string; title: string }> = {
  "cloud-practitioner": { org: "AWS", title: "Cloud Practitioner" },
};

export function CertificateCard({ entry }: { entry: ExperienceEntry }) {
  const { org, title } = shortNames[entry.id] ?? entry;
  const badge = entry.photo && photos[entry.photo];
  return (
    <div className="flex aspect-[3/2] max-w-96 -rotate-2 flex-col justify-between gap-2 rounded-3xl bg-[linear-gradient(var(--color-sky)_1rem,white_1rem)] px-5 pt-8 pb-6 text-ink shadow-lg shadow-ink/25 sm:px-8">
      <div className="flex items-center gap-4 text-lg sm:text-xl">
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
      </div>
      <div>
        <p className="text-xl font-bold tracking-tight min-[24rem]:text-2xl sm:text-3xl xl:text-4xl">
          <Todo value={title} />
        </p>
        <p className="mt-2 text-lg sm:text-xl">{site.name}</p>
      </div>
    </div>
  );
}
