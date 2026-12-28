"use client";

import { useEffect, useState } from "react";

import { CheckIcon, CopyIcon } from "@/components/ui/icons";
import { site } from "@/content/site";
import { cn } from "@/lib/cn";

const messages = { idle: "", copied: "Copied!", failed: "Couldn’t copy. Select it instead." };

export function CopyEmail({ className }: { className?: string }) {
  const [state, setState] = useState<keyof typeof messages>("idle");

  useEffect(() => {
    if (state === "idle") return;
    const timer = setTimeout(() => setState("idle"), 2500);
    return () => clearTimeout(timer);
  }, [state]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(site.email);
      setState("copied");
    } catch {
      setState("failed");
    }
  }

  return (
    <span className={cn("relative inline-flex items-center", className)}>
      {site.email}
      <button
        data-feevol="hover"
        type="button"
        onClick={copy}
        aria-label="Copy email address"
        className="grid size-11 place-items-center rounded-full transition-colors hover:bg-raise hover:text-fg"
      >
        {state === "copied" ? <CheckIcon /> : <CopyIcon />}
      </button>
      <span
        role="status"
        className="absolute top-full right-0 text-sm whitespace-nowrap text-fg empty:hidden"
      >
        {messages[state]}
      </span>
    </span>
  );
}
