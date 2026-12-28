"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { useComment } from "@/components/ui/CommentDialog";
import { ThemeSwitch } from "@/components/ui/ThemeSwitch";
import { site } from "@/content/site";

const item =
  "inline-flex min-h-11 items-center px-1.5 underline-offset-8 hover:underline aria-[current]:underline sm:px-4.5";

/** Stays at the top. What scrolls or pans under it fades into the background. */
export function SiteHeader() {
  const { open } = useComment();
  const pathname = usePathname();
  return (
    <header className="pointer-events-none sticky top-0 z-30 flex flex-wrap items-center justify-between gap-x-3 px-4 py-2 sm:px-10 sm:py-2.5 lg:px-16">
      <span
        aria-hidden
        className="absolute inset-x-0 top-0 -bottom-7 -z-10 fade-in-on-scroll bg-linear-to-b from-bg from-35% via-bg/75 via-70% to-bg/0"
      />
      <Link
        data-feevol="hover"
        href="/"
        className="pointer-events-auto inline-flex min-h-11 items-center text-xl font-bold tracking-tight whitespace-nowrap sm:text-2xl"
      >
        {site.name}
      </Link>
      <nav
        aria-label="Main"
        className="pointer-events-auto flex items-center text-[0.9375rem] sm:text-base"
      >
        <Link
          data-feevol="hover"
          href="/about"
          aria-current={pathname === "/about" ? "page" : undefined}
          className={item}
        >
          About
        </Link>
        <button data-feevol="hover" type="button" onClick={() => open()} className={item}>
          Say hi
        </button>
        <span className="sm:ml-2">
          <ThemeSwitch />
        </span>
      </nav>
    </header>
  );
}
