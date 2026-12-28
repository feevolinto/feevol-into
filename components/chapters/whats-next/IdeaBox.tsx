"use client";

import type { FormEvent } from "react";

import { useComment } from "@/components/ui/CommentDialog";
import { cn } from "@/lib/cn";

/** A message box that hands its text to the comment dialog, which does the sending. */
export function IdeaBox({ className }: { className?: string }) {
  const comment = useComment();

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const idea = String(new FormData(event.currentTarget).get("idea")).trim();
    comment.open(idea || undefined); // With nothing typed, an earlier draft stays.
  }

  return (
    <form
      onSubmit={submit}
      className={cn(
        "flex flex-col rounded-[2.5rem] rounded-bl-md border border-white bg-white p-6 text-ink sm:p-10 light:border-mute",
        className,
      )}
    >
      <label htmlFor="idea" className="text-lg leading-none font-semibold sm:text-[26px]">
        You<span className="sr-only">r message</span>
      </label>
      <textarea
        id="idea"
        name="idea"
        maxLength={1500}
        placeholder="Hey Feevol, let’s build…"
        className="mt-3 min-h-32 w-full flex-1 resize-none rounded-lg font-hand text-4xl leading-tight placeholder:text-ink/75 sm:text-[64px] lg:text-[78px]"
      />
      <button
        type="submit"
        className="mt-3 min-h-11 self-end rounded-full bg-blue px-8 py-3 text-lg leading-snug font-semibold text-on-blue transition-transform active:scale-97 sm:text-2xl"
      >
        Send
      </button>
    </form>
  );
}
