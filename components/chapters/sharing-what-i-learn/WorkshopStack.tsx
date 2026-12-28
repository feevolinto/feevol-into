"use client";

import { useRef, useState } from "react";

import { PhotoPrint } from "@/components/ui/PhotoPrint";
import { type PhotoId, photos as library } from "@/content/photos";
import { cn } from "@/lib/cn";

type StackedPhoto = {
  photo: PhotoId;
  /** Left, top and width in percent of the box, then how it lies while stacked and fanned out. */
  box: { left: string; top: string; width: string };
  stacked: string;
  fanned: string;
};

const stack: readonly StackedPhoto[] = [
  {
    photo: "serverless-workshop",
    box: { left: "0%", top: "5.2%", width: "79.8%" },
    stacked: "rotate(-2deg)",
    fanned: "translate(-11.5%, 3%) rotate(-4deg) scale(0.78)",
  },
  {
    photo: "serverless-screen",
    box: { left: "32.9%", top: "-3%", width: "42%" },
    stacked: "rotate(6deg)",
    fanned: "translate(56%, 1%) rotate(7deg)",
  },
];

/** Two photos of one workshop. Hover, focus or a tap fans them out; choosing one puts it in front. */
export function WorkshopStack() {
  const [open, setOpen] = useState(false);
  const [front, setFront] = useState<PhotoId>("serverless-workshop");
  const tapOpens = useRef(false);

  return (
    <div
      data-open={open || undefined}
      className="relative isolate aspect-[620/368]"
      onPointerEnter={(event) => event.pointerType !== "touch" && setOpen(true)}
      onPointerLeave={(event) => event.pointerType !== "touch" && setOpen(false)}
      onFocus={(event) => event.target.matches(":focus-visible") && setOpen(true)}
      onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && setOpen(false)}
    >
      {stack.map(({ photo, box, stacked, fanned }) => (
        <div
          key={photo}
          className={cn("absolute transition-transform duration-280", front === photo && "z-1")}
          style={{ ...box, transform: open ? fanned : stacked }}
        >
          <div className="relative transition-transform has-active:scale-97">
            <PhotoPrint photo={photo} sizes="(min-width: 640px) 500px, 80vw" />
            <button
              type="button"
              aria-label={`Bring to the front: ${library[photo].alt}`}
              className="absolute inset-0 rounded-xl"
              onPointerDown={(event) => {
                tapOpens.current = event.pointerType === "touch" && !open;
              }}
              onClick={() => {
                if (tapOpens.current) setOpen(true);
                else setFront(photo);
                tapOpens.current = false;
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
