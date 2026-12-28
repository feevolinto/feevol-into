"use client";

import { useRef } from "react";

import { type Line, codeLength, lineLength, lines } from "@/components/chapters/off-the-clock/code";
import { useTyping } from "@/components/chapters/off-the-clock/useTyping";
import type { Hobby } from "@/components/chapters/off-the-clock/wall";
import { cn } from "@/lib/cn";

type MonitorProps = {
  built: boolean;
  /** The line whose photos are lit. */
  active: Hobby | null;
  pinned: Hobby | null;
  onPreview: (hobby: Hobby | null) => void;
  onPin: (hobby: Hobby) => void;
  className?: string;
};

/** Where the caret rests when nothing is chosen. */
const RESTING_LINE: Hobby = "volleyball";

/** The screen. Text size and width come from className. */
export function Monitor({ built, active, pinned, onPreview, onPin, className }: MonitorProps) {
  const screen = useRef<HTMLDivElement>(null);
  const { typed, finish } = useTyping(screen, codeLength, built);
  const typing = typed < codeLength;

  const rows = lines.map((line, index) => {
    const start = lines.slice(0, index).reduce((sum, before) => sum + lineLength(before), 0);
    const visible = Math.min(Math.max(typed - start, 0), lineLength(line));
    const beingTyped = typed >= start && typed < start + lineLength(line);
    const current = typing ? beingTyped : line.hobby === (active ?? RESTING_LINE);
    return { line, visible, current };
  });

  return (
    <div
      className={cn(
        "rounded-[17px] border-2 border-[#686b74] bg-[#0b0b0d] p-2 text-white",
        className,
      )}
    >
      <div ref={screen} className="overflow-hidden rounded-[9px] bg-ink font-code">
        <div className="flex h-[34px] items-end gap-2 bg-white/5 pl-3.5">
          <span aria-hidden className="mb-3 flex gap-[7px]">
            <span className="size-[9px] rounded-full bg-tomato" />
            <span className="size-[9px] rounded-full bg-lime" />
            <span className="size-[9px] rounded-full bg-sky" />
          </span>
          <span className="ml-3 rounded-t-[7px] bg-ink px-4 py-1.5 text-[13px] leading-none">
            offTheClock.ts
          </span>
        </div>
        <div role="group" aria-label="What I do off the clock" className="pt-3 pb-3.5">
          {rows.map(({ line, visible, current }, index) => {
            const content = (
              <Row number={index + 1} line={line} visible={visible} caret={current} />
            );
            const row = cn(
              "flex w-full py-[3px] text-left leading-[21px]",
              current && "bg-blue/35",
            );
            const { hobby } = line;
            if (!hobby) {
              return (
                <div key={index} className={row}>
                  {content}
                </div>
              );
            }
            return (
              <button
                key={index}
                type="button"
                aria-pressed={pinned === hobby}
                className={cn(
                  row,
                  "items-center -outline-offset-2 in-data-stacked:pointer-coarse:min-h-11",
                )}
                onClick={() => onPin(hobby)}
                onPointerEnter={(event) => event.pointerType === "mouse" && onPreview(hobby)}
                onPointerLeave={() => onPreview(null)}
                onFocus={(event) => {
                  finish(); // Never leave focus on a line that is not there yet.
                  if (event.currentTarget.matches(":focus-visible")) onPreview(hobby);
                }}
                onBlur={() => onPreview(null)}
              >
                {content}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

type RowProps = { number: number; line: Line; visible: number; caret: boolean };

/** Text still to come keeps its place and stays readable to assistive technology. */
function Row({ number, line, visible, caret }: RowProps) {
  const parts = line.tokens.map((token, index) => {
    const start = line.tokens.slice(0, index).reduce((sum, { text }) => sum + text.length, 0);
    const cut = Math.min(Math.max(visible - start, 0), token.text.length);
    return { ...token, shown: token.text.slice(0, cut), rest: token.text.slice(cut), start };
  });
  const hasCaret = (start: number, length: number, last: boolean) =>
    caret && visible >= start && (visible < start + length || (last && visible === start + length));
  return (
    <>
      <span
        aria-hidden
        className={cn(
          "mr-[1em] w-[1.6em] shrink-0 text-right text-white/60 in-data-canvas:mr-[1.2em] in-data-canvas:w-[2.2em]",
          visible === 0 && !caret && "opacity-0",
        )}
      >
        {number}
      </span>
      <span className="whitespace-pre-wrap">
        {parts.map(({ className, text, shown, rest, start }, index) => (
          <span key={start} className={className}>
            {shown}
            {hasCaret(start, text.length, index === parts.length - 1) && (
              <span aria-hidden className="relative">
                <span className="absolute -top-[0.1em] left-0 h-[1.3em] w-[3px] bg-blue" />
              </span>
            )}
            {rest && <span className="opacity-0">{rest}</span>}
          </span>
        ))}
      </span>
    </>
  );
}
