import type { ReactNode } from "react";

import { type PartId, parts } from "@/components/chapters/growing-builders/parts";
import {
  awsLogo,
  chipShape,
  partShapes,
  type Shape,
} from "@/components/chapters/growing-builders/shapes";
import { cn } from "@/lib/cn";
import { toneVar } from "@/lib/tone";

type ServerDrawingProps = {
  open: PartId;
  /** False while the server is still one box. */
  apart: boolean;
  onOpen: (part: PartId) => void;
};

const move = "transition-transform duration-700 ease-move";

function Part({
  id,
  open,
  apart,
  onOpen,
  children,
}: ServerDrawingProps & { id: PartId; children?: ReactNode }) {
  const { tone, closedShift } = parts.find((part) => part.id === id)!;
  const isOpen = open === id;
  return (
    <g
      className={cn(
        move,
        "cursor-pointer",
        isOpen
          ? "[--face:var(--color-raise)] [--line:var(--tone)] light:[--face:var(--tone)] light:[--line:var(--color-fg)]"
          : "[--face:var(--color-bg)] [--line:var(--color-fg)]",
      )}
      style={
        {
          "--tone": toneVar(tone),
          transform: apart ? "none" : `translateY(${closedShift}px)`,
        } as React.CSSProperties
      }
      strokeWidth={isOpen ? 4.4 : 3.3}
      onPointerEnter={(event) => event.pointerType !== "touch" && onOpen(id)}
      onClick={() => onOpen(id)}
    >
      <Outline shape={partShapes[id]} />
      {children}
    </g>
  );
}

function Outline({ shape }: { shape: Shape }) {
  return (
    <>
      {shape.faces.map((face) => (
        <path key={face} d={face} className="fill-(--face) stroke-(--line) transition-colors" />
      ))}
      <path d={shape.lines} className="fill-none stroke-(--line) transition-colors" />
    </>
  );
}

/** The server. Its parts answer the pointer here; the buttons beside it serve everyone else. */
export function ServerDrawing(props: ServerDrawingProps) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 417 936"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="block w-full overflow-visible"
    >
      <path
        d="M13.2 148.5V738M241.8 280.5V870M403.8 187V776"
        strokeWidth={2.2}
        strokeDasharray="2.2 9.8"
        className={cn(
          "stroke-mute transition-opacity delay-500",
          props.apart ? "opacity-100" : "opacity-0",
        )}
      />
      <Part {...props} id="events" />
      <Part {...props} id="team" />
      <Part {...props} id="hackathons">
        <path d={chipShape} className="fill-[#232f3e] stroke-(--line) transition-colors" />
        <path d={awsLogo} transform="matrix(.866 .5 -.866 .5 224.5 461)" className="fill-white" />
      </Part>
      <Part {...props} id="talks" />
      <Part {...props} id="workshops" />
    </svg>
  );
}
