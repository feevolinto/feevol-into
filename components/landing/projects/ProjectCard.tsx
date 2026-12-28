import Image from "next/image";

import { photos } from "@/content/photos";
import type { Project } from "@/content/projects";
import { cn } from "@/lib/cn";
import { toneFill } from "@/lib/tone";

/** A project's screenshot in its device. Everything is sized by the card's own width. */
export function ProjectCard({ photo, device, tone }: Project) {
  const { src, width, height, alt } = photos[photo];
  const phone = device === "phone";
  const image = (
    <Image
      src={src}
      width={width}
      height={height}
      alt={alt}
      sizes={
        phone ? "(min-width: 768px) 306px, 50vw" : "(min-width: 768px) 560px, calc(85vw - 3.4rem)"
      }
      // Lazy pictures would pop in as they are swiped into view.
      loading="eager"
      fetchPriority="low"
      draggable={false}
      className="w-full"
    />
  );
  return (
    <div
      className={cn(
        "@container aspect-5/4 overflow-hidden rounded-2xl sm:aspect-11/7",
        toneFill[tone],
      )}
    >
      {/* Auto margins centre a short screenshot and let a tall one run off the bottom. */}
      <div className={cn("flex size-full", phone ? "pt-[5.5cqw]" : "py-[6.7cqw]")}>
        {phone ? (
          <div className="mx-auto h-max w-[50cqw] shrink-0 overflow-hidden rounded-t-[6.7cqw] border-[1.8cqw] border-b-0 border-ink bg-ink">
            <div className="overflow-hidden rounded-t-[4.9cqw]">{image}</div>
          </div>
        ) : (
          <div className="m-auto w-[85cqw] shrink-0 overflow-hidden rounded-[1.8cqw] bg-white shadow-xl shadow-ink/25">
            <div className="flex h-[4.6cqw] items-center gap-[1cqw] pl-[2.4cqw]">
              <span className="size-[1.4cqw] rounded-full bg-tomato" />
              <span className="size-[1.4cqw] rounded-full bg-lime" />
              <span className="size-[1.4cqw] rounded-full bg-sky" />
            </div>
            {image}
          </div>
        )}
      </div>
    </div>
  );
}
