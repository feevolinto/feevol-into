"use client";

import {
  type FormEvent,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  Suspense,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import { UrlTab } from "@/components/landing/ask/UrlTab";
import { clearFirstPaint, firstPaintScript } from "@/components/landing/ask/firstPaint";
import { matchTab } from "@/components/landing/ask/matchTab";
import { SendIcon } from "@/components/landing/ask/SendIcon";
import { DEFAULT_TAB, type TabId, questionFor, tabs, withTab } from "@/components/landing/ask/tabs";
import { useAnswering } from "@/components/landing/ask/useAnswering";
import { useTypedText } from "@/components/landing/ask/useTypedText";
import { useShowEntry } from "@/components/landing/showEntry";
import { useReducedMotion } from "@/lib/media";
import { cn } from "@/lib/cn";
import { toneFill } from "@/lib/tone";

const NO_MATCH =
  "I don’t have an answer for that. Try projects, experience, community, speaking or notes.";

export function Ask({ answers }: { answers: Record<TabId, ReactNode> }) {
  const [tab, setTab] = useState<TabId>(DEFAULT_TAB);
  const [fade, setFade] = useState(false);
  const [missed, setMissed] = useState(false);
  const question = useTypedText(questionFor(DEFAULT_TAB));
  const reducedMotion = useReducedMotion();
  const tablist = useRef<HTMLDivElement>(null);
  const section = useRef<HTMLElement>(null);
  const caret = useRef<HTMLSpanElement>(null);
  const { phase, answer, finish } = useAnswering(caret);

  // Once another answer is up, the first paint's styles have done their job.
  useLayoutEffect(() => {
    if (tab !== DEFAULT_TAB) clearFirstPaint();
  }, [tab]);

  /** Asking has the agent think and write. The arrow keys, used to flick through, show it at once. */
  function show(next: TabId, asked: boolean) {
    setMissed(false);
    setFade(asked && reducedMotion);
    setTab(next);
    if (asked && !reducedMotion) {
      clearFirstPaint();
      answer(`panel-${next}`);
      // The answer is below the first screen. Bring it up, as a chat does.
      if (section.current!.getBoundingClientRect().top > window.innerHeight / 4)
        section.current!.scrollIntoView({ behavior: "smooth" });
    } else finish();
    window.history.replaceState(null, "", withTab(window.location.href, next));
  }

  useShowEntry(() => {
    show("experience", false);
    question.set(questionFor("experience"));
  });

  function followUrl(next: TabId) {
    if (next === tab) return;
    setMissed(false);
    setFade(false);
    finish();
    setTab(next);
    question.set(questionFor(next));
  }

  function pick(event: MouseEvent, next: TabId) {
    const byPointer = event.detail > 0;
    if (next === tab && byPointer) return question.set(questionFor(next));
    show(next, byPointer);
    if (byPointer && !reducedMotion) question.type(questionFor(next));
    else question.set(questionFor(next));
  }

  function onTabKeyDown(event: KeyboardEvent) {
    const current = tabs.findIndex(({ id }) => id === tab);
    const target = {
      ArrowRight: (current + 1) % tabs.length,
      ArrowLeft: (current - 1 + tabs.length) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[event.key];
    const next = target === undefined ? undefined : tabs[target];
    if (!next || event.ctrlKey || event.metaKey || event.altKey) return;
    event.preventDefault();
    show(next.id, false);
    question.set(next.question);
    tablist.current?.querySelector<HTMLElement>(`#tab-${next.id}`)?.focus();
  }

  function ask(event: FormEvent) {
    event.preventDefault();
    const match = matchTab(question.text);
    if (match) show(match, true);
    else setMissed(true);
  }

  return (
    <section
      ref={section}
      aria-label="Ask about Feevol"
      className="mt-7 scroll-mt-20 sm:mt-[clamp(1.75rem,5.4svh,3rem)]"
    >
      <Suspense fallback={null}>
        <UrlTab onChange={followUrl} />
      </Suspense>

      <div className="mx-auto max-w-[42rem] px-4">
        <form
          data-feevol="lg:beside"
          onSubmit={ask}
          className="flex items-center gap-1 rounded-[1.75rem] bg-raise p-1.5 pl-4 outline-blue has-[input:focus-visible]:outline-3 has-[input:focus-visible]:outline-offset-3 sm:pl-5"
        >
          <div className="relative min-w-0 grow text-base max-sm:tracking-tight max-[22.5rem]:text-sm">
            <input
              id="question"
              aria-label="Your question"
              value={question.text}
              onChange={(event) => question.set(event.target.value)}
              onFocus={(event) => event.target.select()}
              maxLength={120}
              autoComplete="off"
              enterKeyHint="go"
              className="peer h-11 w-full caret-blue outline-none sm:h-10"
            />
            {/* The caret of the design, until the real one takes over. */}
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 flex items-center overflow-hidden peer-focus:hidden"
            >
              <span className="invisible whitespace-pre">{question.text}</span>
              <span className="ml-[0.3em] h-[1.35em] w-[3px] shrink-0 bg-blue" />
            </span>
          </div>
          <button
            // While the agent works, pressing it shows the whole answer.
            type={phase ? "button" : "submit"}
            onClick={phase && finish}
            aria-label={phase ? "Show the whole answer" : "Ask"}
            className="grid size-11 shrink-0 place-items-center rounded-full bg-fg text-xl text-bg transition-transform active:scale-97 sm:size-10 pointer-coarse:size-11"
          >
            <SendIcon phase={phase} />
          </button>
        </form>
        <p role="status" className="text-center text-lg">
          {missed && <span className="mt-4 block">{NO_MATCH}</span>}
        </p>
      </div>

      <div className="relative mx-auto mt-3 flex w-fit flex-col items-center px-4 sm:mt-4">
        <span
          aria-hidden
          className="mb-2 -rotate-3 font-hand text-2xl leading-none whitespace-nowrap max-sm:hidden lg:absolute lg:top-1/2 lg:left-full lg:mb-0 lg:-translate-y-1/2 xl:text-3xl"
        >
          or pick one
        </span>
        <div
          ref={tablist}
          role="tablist"
          aria-label="Questions"
          onKeyDown={onTabKeyDown}
          className="flex flex-wrap justify-center gap-2"
        >
          {tabs.map(({ id, label, tone }) => (
            <button
              key={id}
              data-feevol="hover"
              id={`tab-${id}`}
              type="button"
              role="tab"
              aria-selected={id === tab}
              aria-controls={`panel-${id}`}
              tabIndex={id === tab ? 0 : -1}
              onClick={(event) => pick(event, id)}
              className={cn(
                "min-h-11 rounded-full px-4 font-semibold transition active:scale-97 sm:text-[0.9375rem] pointer-fine:sm:min-h-9",
                id === tab ? toneFill[tone] : "bg-raise pointer-fine:hover:bg-fg/15",
              )}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Runs from the server's HTML only. See Next's guide on preventing flash before hydration. */}
      <script
        type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
        suppressHydrationWarning
        dangerouslySetInnerHTML={{ __html: firstPaintScript }}
      />

      <div
        className="relative mt-10 sm:mt-14"
        onPointerDown={phase && finish}
        onFocus={phase && finish}
      >
        <span
          ref={caret}
          aria-hidden
          className="pointer-events-none absolute top-0 left-0 z-1 w-[3px] bg-blue opacity-0"
        />
        {tabs.map(({ id }) => (
          <div
            key={id}
            id={`panel-${id}`}
            role="tabpanel"
            aria-labelledby={`tab-${id}`}
            className={cn(
              id !== tab && "hidden",
              fade && "transition-opacity starting:opacity-0",
              phase === "thinking" && "pointer-events-none opacity-0",
            )}
          >
            {answers[id]}
          </div>
        ))}
      </div>
    </section>
  );
}
