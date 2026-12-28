import Image from "next/image";
import type { CSSProperties } from "react";

import styles from "@/components/canvas/canvas.module.css";
import { AgentCursor } from "@/components/ui/AgentCursor";
import { Folder } from "@/components/ui/Folder";
import { Highlighter } from "@/components/ui/Highlighter";
import { PhotoPop } from "@/components/ui/PhotoPop";
import { SelectionBox } from "@/components/ui/SelectionBox";
import { type ChapterId, getChapter } from "@/content/chapters";
import { photos } from "@/content/photos";
import { cn } from "@/lib/cn";

/** Place and tilt on the canvas, from the design. */
const folders: readonly { id: ChapterId; x: number; y: number; tilt: number }[] = [
  { id: "growingBuilders", x: 438, y: 91, tilt: 3 },
  { id: "competitions", x: 939, y: 146, tilt: -3 },
  { id: "upForCs", x: 187, y: 355, tilt: -3 },
  { id: "offTheClock", x: 1102, y: 388, tilt: 3 },
  { id: "whereItStarted", x: 231, y: 605, tilt: 4 },
  { id: "sharingWhatILearn", x: 1086, y: 647, tilt: -1 },
];

const { src, width, height, alt } = photos.portrait;
const hand = "mx-[0.4em] text-[1.25em]";

/** One set of markup for both layouts; canvas.module.css moves it into place on the canvas. */
export function AboutLanding() {
  return (
    <section
      data-place={0}
      tabIndex={-1}
      aria-labelledby="about-heading"
      className={cn("mx-auto max-w-5xl px-10 pt-6 pb-16 text-center outline-none", styles.landing)}
    >
      <div
        data-feevol-home
        className={cn(
          "relative mx-auto aspect-[363/400] w-[min(20rem,100%)] enter",
          styles.portrait,
        )}
      >
        <PhotoPop
          label="Spin Feevol’s photo"
          className="absolute inset-0 rounded-3xl"
          photoClassName="overflow-hidden rounded-b-3xl"
        >
          <span className="absolute inset-x-0 bottom-0 h-[89.25%] rounded-3xl bg-sky" />
          <Image
            src={src}
            width={width}
            height={height}
            alt={alt}
            sizes="(min-width: 1024px) 38vw, 20rem"
            preload
            draggable={false}
            className="absolute inset-0 size-full object-cover object-top"
          />
        </PhotoPop>
      </div>
      <h1
        id="about-heading"
        className={cn(
          "mt-6 enter font-hand text-[clamp(3.25rem,16vw,5.5rem)] leading-none whitespace-nowrap [--delay:120ms]",
          styles.title,
        )}
      >
        hi, I’m Feevol!
      </h1>
      <p
        className={cn(
          "-mx-4 mt-5 enter text-lg leading-loose [--delay:200ms] sm:mx-auto sm:max-w-2xl sm:text-xl",
          styles.sentence,
        )}
      >
        <span className="lg:block">a developer who builds products end to end.</span> I
        <Highlighter tone="pink" className={hand}>
          design with intent
        </Highlighter>
        and
        <Highlighter tone="sky" className={hand}>
          think in systems
        </Highlighter>
        to create solutions that work, stay
        <Highlighter tone="tomato" className={hand}>
          human-centered
        </Highlighter>
        and
        <Highlighter tone="lime" className={hand}>
          scale with purpose.
        </Highlighter>
      </p>
      <nav
        aria-label="Chapters"
        className={cn(
          "mt-24 grid grid-cols-2 gap-x-10 gap-y-20 sm:grid-cols-3 sm:gap-x-24 sm:gap-y-24",
          styles.folders,
        )}
      >
        {folders.map(({ id, x, y, tilt }, index) => {
          const { slug, tone, folder } = getChapter(id);
          return (
            folder && (
              <div
                key={id}
                // The Designer has the first one.
                data-feevol={index > 0 || undefined}
                className={cn(
                  "group/pick mx-auto w-full max-w-48 enter has-data-open:z-1",
                  styles.folder,
                )}
                style={
                  {
                    "--x": `${x}px`,
                    "--y": `${y}px`,
                    "--tilt": `${tilt}deg`,
                    // Each follows a little sooner than the one before.
                    "--delay": `${Math.round(260 + 95 * index ** 0.75)}ms`,
                  } as CSSProperties
                }
              >
                <Folder
                  label={folder.label}
                  photos={folder.photos}
                  tone={tone}
                  href={`#${slug}`}
                  className="w-full"
                  defaultOpen={id === "growingBuilders"}
                />
                <span
                  aria-hidden
                  className={cn(
                    "pointer-events-none absolute -top-11 -right-13 -left-13 hidden h-58 opacity-0 transition-opacity group-has-data-open/pick:opacity-100",
                    styles.selection,
                  )}
                >
                  <SelectionBox className="size-full" />
                </span>
              </div>
            )
          );
        })}
      </nav>
      <span
        className={cn(
          "pointer-events-none absolute top-49 left-176 z-2 hidden enter text-[1.3125rem] [--delay:800ms] [--from-x:9rem] [--from-y:7rem]",
          styles.cursor,
        )}
      >
        <span className="leave">
          <AgentCursor role="designer" />
        </span>
      </span>
    </section>
  );
}
