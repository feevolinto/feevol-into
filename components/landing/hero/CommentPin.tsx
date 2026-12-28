"use client";

import Image from "next/image";
import { type FocusEvent, Fragment, useState } from "react";

import styles from "@/components/landing/hero/pin.module.css";
import { showEntry } from "@/components/landing/showEntry";
import { photos } from "@/content/photos";
import { credentials } from "@/content/site";

/**
 * A comment pin, as on a design canvas: Feevol's face in a bubble. Hovered, focused or pressed it
 * opens to what it says, to the right, or to the left in a narrow window. Each credential in it
 * goes to its entry in Experience.
 */
export function CommentPin() {
  const [open, setOpen] = useState(false);

  function onBlur({ currentTarget, relatedTarget }: FocusEvent) {
    if (!currentTarget.contains(relatedTarget)) setOpen(false);
  }

  return (
    <span data-feevol="hover" data-open={open || undefined} onBlur={onBlur} className={styles.pin}>
      <button
        type="button"
        aria-label="Feevol’s credentials"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className={styles.toggle}
      />
      <span className={styles.bubble}>
        <span className="relative size-8 shrink-0 overflow-hidden rounded-full bg-sky">
          <Image
            src={photos.portrait.src}
            width={photos.portrait.width}
            height={photos.portrait.height}
            alt=""
            sizes="64px"
            className="absolute top-[6%] left-[-22%] w-[144%] max-w-none"
          />
        </span>
        <span className={styles.text}>
          {credentials.map(({ name, entry, thanks }, index) => (
            <Fragment key={entry}>
              {index > 0 && <span className={styles.dot}> · </span>}
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  showEntry(entry, thanks);
                }}
                className={styles.link}
              >
                {name}
              </button>
            </Fragment>
          ))}
        </span>
      </span>
    </span>
  );
}
