"use client";

import { useComment } from "@/components/ui/CommentDialog";

/** Says "press C" where there is likely a keyboard. It is a button either way. */
export function CommentHint() {
  const { open } = useComment();
  return (
    <button
      data-feevol="hover"
      type="button"
      onClick={() => open()}
      className="inline-flex min-h-11 items-center transition-colors hover:text-fg"
    >
      <span className="hidden pointer-fine:inline">
        press <kbd className="mx-1 rounded-lg bg-raise px-3 py-1 font-sans text-fg">C</kbd> to leave
        a comment
      </span>
      <span className="underline underline-offset-4 pointer-fine:hidden">Leave a comment</span>
    </button>
  );
}
