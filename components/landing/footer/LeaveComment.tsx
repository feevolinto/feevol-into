"use client";

import { useComment } from "@/components/ui/CommentDialog";
import { pillButton } from "@/components/ui/Pill";

export function LeaveComment() {
  const { open } = useComment();
  return (
    <button
      data-feevol
      type="button"
      onClick={() => open()}
      className={`${pillButton} text-xl whitespace-nowrap`}
    >
      Leave a comment
    </button>
  );
}
