"use client";

import { useComment } from "@/components/ui/CommentDialog";
import { pillButton } from "@/components/ui/Pill";

export function LeaveComment() {
  const { open } = useComment();
  return (
    <button type="button" onClick={() => open()} className={`${pillButton} text-xl`}>
      Leave a comment
    </button>
  );
}
