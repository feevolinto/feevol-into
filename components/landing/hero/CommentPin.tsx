"use client";

import Image from "next/image";
import { useState } from "react";

import styles from "@/components/landing/hero/pin.module.css";
import { photos } from "@/content/photos";
import { site } from "@/content/site";

/**
 * A comment pin, as on a design canvas: Feevol's face in a bubble. Hovered, focused or pressed it
 * opens to what it says, to the right, or to the left in a narrow window.
 */
export function CommentPin() {
  const [open, setOpen] = useState(false);
  return (
    <button
      data-feevol="hover"
      type="button"
      aria-expanded={open}
      onClick={() => setOpen(!open)}
      onBlur={() => setOpen(false)}
      className={styles.pin}
    >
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
        <span className={styles.text}>{site.credentials.join(" · ")}</span>
      </span>
    </button>
  );
}
