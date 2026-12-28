"use client";

import Image from "next/image";
import { useState } from "react";

import { CrossFade } from "@/components/landing/answers/CrossFade";
import { useComment } from "@/components/ui/CommentDialog";
import { PhotoPrint } from "@/components/ui/PhotoPrint";
import { pillButton } from "@/components/ui/Pill";
import { photos } from "@/content/photos";
import { talks, talksInvite } from "@/content/talks";
import { cn } from "@/lib/cn";

export default function Speaking() {
  const [selected, setSelected] = useState(talks[0]?.id);
  const { open } = useComment();
  const others = talks.filter(({ id }) => id !== selected);

  return (
    <div className="mx-auto grid w-full max-w-[80.25rem] gap-3 text-left lg:grid-cols-2 lg:gap-18">
      <div className="max-lg:mx-auto max-lg:w-full max-lg:max-w-xl">
        <CrossFade
          active={selected}
          items={talks.map(({ id, title, photo }) => ({
            id,
            content: (
              <PhotoPrint
                photo={photo}
                caption={title}
                rotation={-1.5}
                sizes="(min-width: 1024px) 606px, 95vw"
                className="text-lg lg:text-[1.625rem]"
                imageClassName="aspect-[3/2]"
              />
            ),
          }))}
        />
        <div className="max-lg:hidden">
          <div className="mt-2 grid grid-cols-3 gap-2">
            {/* Keyed by place, so the button that was pressed keeps the focus. */}
            {others.map(({ id, title, photo }, index) => (
              <button
                key={index}
                type="button"
                aria-label={`Show ${title}`}
                onClick={() => setSelected(id)}
                className="transition-transform active:scale-97 nth-2:translate-y-2"
              >
                <Image
                  src={photos[photo].src}
                  width={photos[photo].width}
                  height={photos[photo].height}
                  alt=""
                  sizes="200px"
                  className="aspect-[3/2] w-full rounded-xl border-4 border-white bg-white object-cover"
                />
              </button>
            ))}
          </div>
          <p className="mt-4 text-center font-hand text-[2rem] text-blue">
            click a talk, the photo changes
          </p>
        </div>
      </div>

      <div className="flex flex-col">
        <ul>
          {talks.map(({ id, title, event, kind }) => (
            <li key={id} className="mb-1">
              <button
                data-feevol="hover"
                type="button"
                aria-pressed={id === selected}
                onClick={() => setSelected(id)}
                className={cn(
                  "flex w-full items-baseline justify-between gap-6 rounded-2xl px-4 py-4 text-left transition active:scale-97 lg:px-6 lg:py-7",
                  id === selected ? "bg-raise" : "text-mute pointer-fine:hover:bg-raise/50",
                )}
              >
                <span>
                  <span className="block text-xl leading-snug font-semibold tracking-[-0.01em] text-fg lg:text-[1.75rem] lg:leading-8">
                    {title}
                  </span>
                  <span className="mt-1 block text-mute lg:mt-2 lg:text-lg">{event}</span>
                </span>
                <span className="shrink-0 lg:text-[1.0625rem]">{kind}</span>
              </button>
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 lg:mt-auto lg:pr-0 lg:pb-3 lg:pl-6">
          <p className="font-hand text-3xl lg:text-[2.6rem]">{talksInvite.aside}</p>
          <button type="button" onClick={() => open()} className={`${pillButton} text-lg`}>
            {talksInvite.action}
          </button>
        </div>
      </div>
    </div>
  );
}
