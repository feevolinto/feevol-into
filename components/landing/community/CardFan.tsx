"use client";

import Image from "next/image";
import { type CSSProperties, useState } from "react";

import { ArrowIcon } from "@/components/landing/ask/ArrowIcon";
import { Topics } from "@/components/landing/community/Topics";
import styles from "@/components/landing/community/fan.module.css";
import { roundButton } from "@/components/ui/Pill";
import type { CommunityCard } from "@/content/community";
import { photos } from "@/content/photos";
import { cn } from "@/lib/cn";
import { toneFill } from "@/lib/tone";

/** Height of the photo and the gap between events, in the ems of fan.module.css. */
const HEIGHT = 19.4;
const GAP = 0.6;

const ratioOf = (photo: CommunityCard["photo"]) => photos[photo].width / photos[photo].height;

/** One tall photo with two stacked beside it, each in its own shape. */
function layOut([tall, ...stacked]: NonNullable<CommunityCard["events"]>) {
  const tallWidth = HEIGHT * ratioOf(tall.photo);
  const inverse = stacked.reduce((sum, { photo }) => sum + 1 / ratioOf(photo), 0);
  const width = (HEIGHT - GAP) / inverse;
  let top = 0;
  const boxes = [{ ...tall, left: 0, top: 0, width: tallWidth, height: HEIGHT }];
  for (const event of stacked) {
    const height = width / ratioOf(event.photo);
    boxes.push({ ...event, left: tallWidth + GAP, top, width, height });
    top += height + GAP;
  }
  return { boxes, ratio: (tallWidth + GAP + width) / HEIGHT };
}

/** Where a card is in the fan: 0 is the front, negative is left, 3 waits behind. */
export function slotOf(index: number, front: number, count: number): number {
  const steps = (((index - front) % count) + count) % count;
  return steps > count / 2 ? steps - count : steps;
}

function Card({
  card,
  slot,
  open,
  onHover,
  onPick,
}: {
  card: CommunityCard;
  slot: number;
  open: boolean;
  onHover: (hovered: boolean) => void;
  onPick: () => void;
}) {
  const { title, line, topics, tone, photo, badge, events } = card;
  const name = title.replace("\n", " ");
  const group = events && layOut(events);
  const sizes = "(min-width: 1024px) 640px, 100vw";
  return (
    <li
      className={styles.card}
      data-slot={slot}
      data-open={open || undefined}
      style={{ "--ratio": group?.ratio ?? ratioOf(photo) } as CSSProperties}
      onPointerEnter={(event) => event.pointerType === "mouse" && onHover(true)}
      onPointerLeave={(event) => event.pointerType === "mouse" && onHover(false)}
    >
      <span aria-hidden className={styles.rest} />
      <div className={cn(styles.body, toneFill[tone])}>
        <div className="absolute top-[1.2em] left-0">
          <h3 className={styles.line}>
            {/* Sized inside, so the em that places the line stays the em of the fan. */}
            <span className="block text-[1.9em] leading-[1.1] font-bold tracking-tight">
              {title}
            </span>
          </h3>
          <p className={cn(styles.line, "leading-[1.35] font-semibold")}>
            {open && topics ? <Topics topics={topics} /> : line}
          </p>
          {topics && <p className="sr-only">{topics.join(", ")}</p>}
        </div>
        <div className={styles.photo}>
          {group?.boxes.map(({ name, photo: id, left, top, width, height }) => (
            <figure
              key={id}
              className="absolute overflow-hidden rounded-[1.2em]"
              style={{
                left: `${left}em`,
                top: `${top}em`,
                width: `${width}em`,
                height: `${height}em`,
              }}
            >
              <Image src={photos[id].src} alt={photos[id].alt} fill sizes={sizes} />
              <figcaption className="absolute bottom-[0.5em] left-[0.5em]">
                <span
                  className={cn(
                    styles.eventName,
                    "block rounded-full bg-ink px-[0.8em] py-[0.25em] font-semibold text-white",
                  )}
                >
                  {name}
                </span>
              </figcaption>
            </figure>
          ))}
          <Image
            src={photos[photo].src}
            alt={events ? "" : photos[photo].alt}
            fill
            sizes={sizes}
            className={cn("object-cover", events && styles.cover)}
          />
        </div>
        {badge && (
          <p className="absolute bottom-[1.4em] left-0">
            <span className={cn(styles.line, "block")}>
              <span
                className={cn(
                  styles.badge,
                  "block rounded-full bg-ink px-[1em] py-[0.4em] font-semibold text-white",
                )}
              >
                {badge}
              </span>
            </span>
          </p>
        )}
        <button
          type="button"
          aria-expanded={open}
          aria-label={slot === 0 ? `${name}: whole photo` : `Bring ${name} to the front`}
          onClick={onPick}
          className="absolute inset-0 -outline-offset-6 outline-current"
        />
      </div>
    </li>
  );
}

/** A fan of cards. The one hovered, or the front one when pressed, opens to its whole photo. */
export function CardFan({
  cards,
  start,
  invite,
  headline,
}: {
  cards: CommunityCard[];
  start: number;
  invite: string;
  headline: string;
}) {
  const [front, setFront] = useState(start);
  const [hovered, setHovered] = useState<number>();
  const [pressed, setPressed] = useState(false);

  function bring(index: number) {
    setFront(index);
    setPressed(false);
    setHovered(undefined);
  }

  const step = (by: number) => bring((front + by + cards.length) % cards.length);

  return (
    <div role="group" aria-label="What the community does" className="@container">
      <ul className={styles.fan}>
        {cards.map((card, index) => (
          <Card
            key={card.title}
            card={card}
            slot={slotOf(index, front, cards.length)}
            open={hovered === undefined ? pressed && index === front : hovered === index}
            onHover={(entered) =>
              setHovered((current) => (entered ? index : current === index ? undefined : current))
            }
            onPick={() => (index === front ? setPressed(!pressed) : bring(index))}
          />
        ))}
      </ul>
      {/* Phones only: there the neighbours are slivers, and hard to tell are buttons. */}
      <div className="mt-2 mb-8 flex justify-center gap-3 @min-[40rem]:hidden">
        <button
          type="button"
          aria-label="Previous card"
          onClick={() => step(-1)}
          className={roundButton}
        >
          <ArrowIcon className="-rotate-90" />
        </button>
        <button
          type="button"
          aria-label="Next card"
          onClick={() => step(1)}
          className={roundButton}
        >
          <ArrowIcon className="rotate-90" />
        </button>
      </div>
      <div className="relative mx-auto max-w-[36rem] text-center">
        <h2 className="text-xl font-semibold tracking-[-0.01em] text-balance @min-[72rem]:text-[1.625rem]">
          {headline}
        </h2>
        <p className="mt-5 -rotate-3 font-hand text-4xl lg:text-5xl">{invite}</p>
        <p aria-live="polite" className="sr-only">
          {cards[front]?.title}
        </p>
      </div>
    </div>
  );
}
