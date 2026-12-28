"use client";

import Image from "next/image";
import { type PointerEvent, useRef } from "react";

import { Lanyard } from "@/components/chapters/up-for-cs/Lanyard";
import { tiltTransform } from "@/components/chapters/up-for-cs/tilt";
import { photos } from "@/content/photos";
import { site } from "@/content/site";
import { useReducedMotion } from "@/lib/media";

const barcode =
  "repeating-linear-gradient(90deg, var(--color-ink) 0 0.45em, transparent 0 0.75em, var(--color-ink) 0 1em, transparent 0 1.35em, var(--color-ink) 0 1.8em, transparent 0 2.45em)";

function share(position: number, start: number, length: number) {
  return Math.min(1, Math.max(0, (position - start) / length));
}

/**
 * The student ID on its lanyard. It fills its parent's width, and 1em is 10 units of the design,
 * where the card is 385 wide. A mouse tilts it; touch and reduced motion leave it flat.
 */
export function IdCard() {
  const card = useRef<HTMLDivElement>(null);
  const glow = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  const { src, width, height, alt } = photos.portrait;

  function tilt(event: PointerEvent<HTMLDivElement>) {
    if (reducedMotion || event.pointerType === "touch" || !card.current || !glow.current) return;
    // The box round the card stays put, so its edges are safe to measure from.
    const box = event.currentTarget.getBoundingClientRect();
    const x = share(event.clientX, box.left, box.width);
    const y = share(event.clientY, box.top, box.height);
    card.current.style.transform = tiltTransform(x, y);
    glow.current.style.transform = `translate(${(x - 0.5) * 100}%, ${(y - 0.5) * 100}%)`;
    glow.current.style.opacity = "1";
  }

  function rest() {
    if (!card.current || !glow.current) return;
    card.current.style.transform = "";
    glow.current.style.opacity = "0";
  }

  return (
    <div className="@container">
      <div className="text-[calc(100cqw/38.5)]">
        <Lanyard className="pointer-events-none relative z-1 mx-auto -mb-[3.4em] block w-[22em]" />
        <div className="group/card" onPointerMove={tilt} onPointerLeave={rest}>
          {/* Leaving springs back; following the pointer is quicker and does not overshoot. */}
          <div
            ref={card}
            className="relative flex h-[53.9em] origin-[50%_2em] flex-col overflow-hidden rounded-[2.6em] bg-[#ecebe6] text-ink shadow-xl shadow-ink/30 transition-transform duration-280 ease-[cubic-bezier(0.34,1.56,0.64,1)] group-hover/card:duration-100 group-hover/card:ease-enter"
          >
            <div className="h-[12.2em] bg-[#7b1113] px-[2.4em] pt-[1.3em] text-white">
              <div aria-hidden className="mx-auto h-[1.5em] w-[7em] rounded-full bg-bg" />
              <p className="mt-[0.55em] text-[2.3em] leading-[1.45] font-semibold tracking-tight whitespace-nowrap">
                University of the Philippines
              </p>
              <p className="text-[2.1em] leading-[1.45] tracking-tight">Student</p>
            </div>
            <Image
              src={src}
              width={width}
              height={height}
              alt={alt}
              sizes="180px"
              draggable={false}
              className="mx-auto mt-[1.1em] h-[21em] w-[17.5em] rounded-[1.4em] bg-sky object-cover object-top"
            />
            <p className="mt-[0.4em] text-center text-[3.6em] leading-[1.3] font-bold tracking-tighter">
              {site.name}
            </p>
            <p className="text-center text-[2.3em] leading-[1.5] tracking-tight">
              Computer Science
            </p>
            <div
              aria-hidden
              className="mx-auto mt-[1.3em] h-[4em] w-[22em]"
              style={{ background: barcode }}
            />
            <div aria-hidden className="mt-auto h-[2.6em] bg-[#014421]" />
            <div
              ref={glow}
              aria-hidden
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_closest-side,rgb(255_255_255/0.6),transparent)] opacity-0 transition-opacity"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
