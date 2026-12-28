"use client";

import { type KeyboardEvent, useRef } from "react";

import { ArrowIcon } from "@/components/landing/ask/ArrowIcon";
import { BuildCaption, BuildStage } from "@/components/landing/projects/FirstBuild";
import { ProjectCard } from "@/components/landing/projects/ProjectCard";
import { COPIES, toMiddle, useCarousel } from "@/components/landing/projects/useCarousel";
import { useFirstBuild } from "@/components/landing/projects/useFirstBuild";
import { AgentCursor } from "@/components/ui/AgentCursor";
import { ExternalLink } from "@/components/ui/ExternalLink";
import { SelectionBox } from "@/components/ui/SelectionBox";
import { projects } from "@/content/projects";
import { cn } from "@/lib/cn";

const count = projects.length;
const slides = Array.from({ length: COPIES }, () => projects).flat();
const roundButton =
  "grid size-12 place-items-center rounded-full bg-fg text-xl text-bg transition-transform active:scale-97";

export function Projects() {
  const root = useRef<HTMLDivElement>(null);
  const { track, active, go, trackProps } = useCarousel(count);
  useFirstBuild(root, count);

  function onKeyDown(event: KeyboardEvent) {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    go(event.key === "ArrowRight" ? 1 : -1);
  }

  return (
    <div
      ref={root}
      role="group"
      aria-roledescription="carousel"
      aria-label="Projects"
      onKeyDown={onKeyDown}
      className="@container"
    >
      <h2 className="sr-only">Projects</h2>
      <div className="[--card:min(660px,100cqw-4rem)]">
        <div className="relative">
          <div
            ref={track}
            tabIndex={0}
            role="group"
            aria-label="Screenshots"
            {...trackProps}
            className="flex snap-x snap-mandatory [scrollbar-width:none] gap-3 overflow-x-auto overflow-y-hidden overscroll-x-contain px-[calc(50cqw-var(--card)/2)] -outline-offset-3 sm:gap-5"
          >
            {slides.map((project, index) => (
              <div
                key={index}
                data-piece="slide"
                aria-hidden={toMiddle(index, count) !== index || undefined}
                // A click on a neighbour brings it in. The buttons do the same for the keyboard.
                onClick={() => go(index - (count + active))}
                className="w-(--card) shrink-0 snap-center"
              >
                <ProjectCard {...project} />
              </div>
            ))}
          </div>
          <div className="pointer-events-none absolute inset-y-0 left-1/2 w-(--card) -translate-x-1/2">
            <div data-piece="frame" className="absolute inset-0">
              <SelectionBox className="size-full" />
              <AgentCursor
                role="designer"
                label="Designer: laying it out"
                className="absolute top-[87%] left-[35%] text-sm lg:left-[80%] lg:text-base xl:left-[94.5%] xl:text-xl"
              />
            </div>
            <BuildStage />
          </div>
        </div>

        <div className="relative mx-auto mt-8 flex w-(--card) flex-col gap-3 sm:flex-row-reverse sm:justify-between">
          <div
            data-piece="controls"
            className="flex shrink-0 items-center gap-2.5 self-start max-sm:w-full"
          >
            <p aria-live="polite" className="font-semibold max-sm:mr-auto sm:text-xl">
              {active + 1} of {count}
              <span className="sr-only">: {projects[active]?.name}</span>
            </p>
            <button
              type="button"
              aria-label="Previous project"
              onClick={() => go(-1)}
              className={roundButton}
            >
              <ArrowIcon className="-rotate-90" />
            </button>
            <button
              type="button"
              aria-label="Next project"
              onClick={() => go(1)}
              className={roundButton}
            >
              <ArrowIcon className="rotate-90" />
            </button>
          </div>
          {/* All captions share one cell, so the page never changes height. */}
          <div data-piece="caption" className="grid">
            {projects.map(({ id, name, summary, href, linkLabel }, index) => (
              <div
                key={id}
                className={cn(
                  "col-start-1 row-start-1 transition-opacity",
                  index !== active && "invisible opacity-0",
                )}
              >
                <h3 className="text-3xl leading-tight font-semibold sm:text-[2rem]">{name}</h3>
                <p className="mt-2 text-lg leading-snug text-mute sm:text-xl">{summary}</p>
                <ExternalLink href={href} className="mt-1 text-lg sm:text-xl">
                  {linkLabel}
                </ExternalLink>
              </div>
            ))}
          </div>
          <BuildCaption name={projects[0]?.name ?? ""} />
        </div>
      </div>
    </div>
  );
}
