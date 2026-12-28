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

import { ArrowIcon } from "@/components/landing/ask/ArrowIcon";
import { UrlTab } from "@/components/landing/ask/UrlTab";
import { clearFirstPaint, firstPaintScript } from "@/components/landing/ask/firstPaint";
import { matchTab } from "@/components/landing/ask/matchTab";
import { DEFAULT_TAB, type TabId, questionFor, tabs, withTab } from "@/components/landing/ask/tabs";
import { useTypedText } from "@/components/landing/ask/useTypedText";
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

  // Once another answer is up, the first paint's styles have done their job.
  useLayoutEffect(() => {
    if (tab !== DEFAULT_TAB) clearFirstPaint();
  }, [tab]);

  function show(next: TabId, animate: boolean) {
    setMissed(false);
    setFade(animate);
    setTab(next);
    window.history.replaceState(null, "", withTab(window.location.href, next));
  }

  function followUrl(next: TabId) {
    if (next === tab) return;
    setMissed(false);
    setFade(false);
    setTab(next);
    question.set(questionFor(next));
  }

  function pick(event: MouseEvent, next: TabId) {
    const byPointer = event.detail > 0;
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
    if (match) show(match, false);
    else setMissed(true);
  }

  return (
    <section aria-label="Ask about Feevol" className="mt-16 sm:mt-24">
      <Suspense fallback={null}>
        <UrlTab onChange={followUrl} />
      </Suspense>

      <div className="mx-auto max-w-[54.5rem] px-4">
        <form
          data-feevol
          onSubmit={ask}
          className="flex items-center gap-1 rounded-[1.75rem] bg-raise p-2 pl-4 outline-blue has-[input:focus-visible]:outline-3 has-[input:focus-visible]:outline-offset-3 sm:gap-2 sm:rounded-4xl sm:p-5 sm:pl-8.5"
        >
          <div className="relative min-w-0 grow text-base max-sm:tracking-tight max-[22.5rem]:text-sm sm:text-[1.75rem]">
            <input
              id="question"
              aria-label="Your question"
              value={question.text}
              onChange={(event) => question.set(event.target.value)}
              onFocus={(event) => event.target.select()}
              maxLength={120}
              autoComplete="off"
              enterKeyHint="go"
              className="peer h-11 w-full caret-blue outline-none sm:h-14"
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
            type="submit"
            aria-label="Ask"
            className="grid size-11 shrink-0 place-items-center rounded-full bg-fg text-xl text-bg transition-transform active:scale-97 sm:size-14 sm:text-[1.75rem]"
          >
            <ArrowIcon />
          </button>
        </form>
        <p role="status" className="text-center text-lg">
          {missed && <span className="mt-4 block">{NO_MATCH}</span>}
        </p>
      </div>

      <div className="relative mx-auto mt-3 flex w-fit flex-col items-center px-4 sm:mt-6">
        <span
          aria-hidden
          className="mb-3 -rotate-3 font-hand text-3xl leading-none whitespace-nowrap xl:absolute xl:top-1/2 xl:left-full xl:mb-0 xl:-translate-y-1/2 xl:text-[2.5rem]"
        >
          or pick one
        </span>
        <div
          ref={tablist}
          role="tablist"
          aria-label="Questions"
          onKeyDown={onTabKeyDown}
          className="flex flex-wrap justify-center gap-2 sm:gap-3"
        >
          {tabs.map(({ id, label, tone }) => (
            <button
              key={id}
              id={`tab-${id}`}
              type="button"
              role="tab"
              aria-selected={id === tab}
              aria-controls={`panel-${id}`}
              tabIndex={id === tab ? 0 : -1}
              onClick={(event) => pick(event, id)}
              className={cn(
                "min-h-11 rounded-full px-4 font-semibold transition-transform active:scale-97 sm:px-5.5 sm:py-2.5 sm:text-xl",
                id === tab ? toneFill[tone] : "bg-raise",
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

      <div className="mt-10 sm:mt-14">
        {tabs.map(({ id }) => (
          <div
            key={id}
            id={`panel-${id}`}
            role="tabpanel"
            aria-labelledby={`tab-${id}`}
            className={cn(id !== tab && "hidden", fade && "transition-opacity starting:opacity-0")}
          >
            {answers[id]}
          </div>
        ))}
      </div>
    </section>
  );
}
