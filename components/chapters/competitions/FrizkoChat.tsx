"use client";

import { type FormEvent, type ReactNode, useEffect, useId, useRef, useState } from "react";

import { coldStorages, SAMPLE_CATCH } from "@/components/chapters/competitions/data";
import { describeCatch } from "@/components/chapters/competitions/describeCatch";
import { ArrowUpIcon, FishIcon } from "@/components/chapters/competitions/icons";
import { PanelHeader } from "@/components/chapters/competitions/PanelHeader";
import { SampleMap } from "@/components/chapters/competitions/SampleMap";
import { CheckIcon } from "@/components/ui/icons";
import { Todo } from "@/components/ui/Todo";
import { cn } from "@/lib/cn";
import { isShown } from "@/lib/todo";
import { toneFill } from "@/lib/tone";

const STEP_MS = 900;
/** What a message goes through. Everything later than the current step is hidden. */
const THINKING = 0;
const LOCATING = 1;
const DONE = 2;

const statusText = ["Thinking…", "Finding a sample location…", "Done. Three sample results."];

/** A scripted sample of Frizko's chat. It calls nothing and knows nothing about the visitor. */
export function FrizkoChat() {
  // Opens on a finished sample, so the server's HTML already shows how it ends.
  const [run, setRun] = useState({ message: SAMPLE_CATCH, step: DONE });
  const [announce, setAnnounce] = useState(false);
  const [empty, setEmpty] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const hintId = useId();

  // Each send makes a new run, which also drops the timer of the one before it.
  useEffect(() => {
    if (run.step === DONE) return;
    const timer = setTimeout(() => setRun({ ...run, step: run.step + 1 }), STEP_MS);
    return () => clearTimeout(timer);
  }, [run]);

  function send(message: string) {
    setRun({ message, step: THINKING });
    setAnnounce(true);
    setEmpty(false);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const field = input.current!;
    const message = field.value.trim();
    if (message) {
      send(message);
      field.value = "";
    } else {
      setEmpty(true);
      field.focus();
    }
  }

  const { message, step } = run;
  return (
    <div className="flex min-h-[720px] flex-col rounded-[2rem] bg-raise p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <PanelHeader
          icon={<FishIcon className="size-8" />}
          tone="lime"
          name="Frizko"
          tagline="Cold Chain Intelligence Platform"
        />
        <span className="rounded-full border border-mute px-3 py-1 text-sm leading-tight text-mute">
          Sample demo
        </span>
      </div>

      <button
        type="button"
        onClick={() => send(message)}
        className="mt-5 min-h-11 max-w-[85%] self-end rounded-3xl rounded-br-md bg-blue px-4 py-2 text-left leading-snug font-semibold wrap-anywhere text-on-blue transition-transform active:scale-97"
      >
        {message}
        <span className="sr-only">, send again</span>
      </button>

      <p role="status" className="sr-only">
        {announce && statusText[step]}
      </p>

      <ul className="mt-5 space-y-1">
        <Step done={step > THINKING} pending="Thinking…">
          {describeCatch(message)}
        </Step>
        <Step hidden={step < LOCATING} done={step > LOCATING} pending="Finding a sample location…">
          Sample location: General Santos
        </Step>
      </ul>

      <div
        className={cn(
          "mt-2.5 max-h-[119px] min-h-18 flex-1 basis-18 overflow-hidden rounded-2xl bg-panel",
          reveal(step >= LOCATING),
        )}
      >
        <SampleMap found={step >= DONE} />
      </div>

      <div className={cn("mt-3", reveal(step >= DONE))}>
        <h4 className="font-semibold">Top 3 in this sample</h4>
        <ol className="mt-2 space-y-2">
          {coldStorages.map(({ name, distance, tone }, index) => (
            <li
              key={tone}
              className="flex min-h-17 items-center gap-4 rounded-2xl bg-panel px-4 py-2 leading-snug"
            >
              <span
                aria-hidden
                className={cn(
                  "grid size-10 shrink-0 place-items-center rounded-full font-bold",
                  toneFill[tone],
                )}
              >
                {index + 1}
              </span>
              <div>
                <p className="font-semibold">
                  {isShown(name) ? <Todo value={name} /> : `Cold storage ${index + 1}`}
                </p>
                <p className="text-[0.9em] text-mute">
                  {isShown(distance) ? (
                    <>
                      <Todo value={distance} /> away, has space
                    </>
                  ) : (
                    "Sample result"
                  )}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <form onSubmit={handleSubmit} noValidate className="mt-auto">
        <p id={hintId} role="alert" className="min-h-7 px-2 text-sm leading-7">
          {empty && `Type a catch first, like ${SAMPLE_CATCH}.`}
        </p>
        <div className="flex items-center rounded-full border border-transparent bg-white p-1.5 text-ink focus-within:outline-3 focus-within:outline-offset-3 focus-within:outline-blue light:border-mute">
          <input
            ref={input}
            type="text"
            aria-label="Text your catch"
            placeholder="Text your catch"
            aria-invalid={empty}
            aria-describedby={hintId}
            autoComplete="off"
            enterKeyHint="send"
            maxLength={60}
            onChange={() => setEmpty(false)}
            className="h-11 min-w-0 flex-1 bg-transparent px-4 outline-none placeholder:text-ink/75"
          />
          <button
            type="submit"
            aria-label="Send"
            className="grid size-11 shrink-0 place-items-center rounded-full bg-ink text-white transition-transform active:scale-97"
          >
            <ArrowUpIcon className="size-6" />
          </button>
        </div>
      </form>
    </div>
  );
}

/** Keeps its space while hidden, so the panel never changes height during a run. */
function reveal(shown: boolean) {
  return shown ? "transition-opacity" : "invisible opacity-0";
}

type StepProps = { done: boolean; hidden?: boolean; pending: string; children: ReactNode };

function Step({ done, hidden = false, pending, children }: StepProps) {
  return (
    <li className={cn("flex gap-3 leading-normal", reveal(!hidden))}>
      {done ? (
        <CheckIcon className="mt-[0.1em] size-[1.3em] shrink-0" />
      ) : (
        <span
          aria-hidden
          className="mx-[0.1em] mt-[0.2em] size-[1.1em] shrink-0 rounded-full border-3 border-dotted border-mute motion-safe:animate-spin"
        />
      )}
      <span className={cn("min-w-0 wrap-anywhere", !done && "text-mute")}>
        {done ? children : pending}
      </span>
    </li>
  );
}
