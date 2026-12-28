"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { useComment } from "@/components/ui/CommentDialog";
import { ThemeSwitch } from "@/components/ui/ThemeSwitch";
import { site } from "@/content/site";

const item =
  "inline-flex min-h-11 items-center px-1.5 underline-offset-8 hover:underline aria-[current]:underline sm:px-4.5";

/** Transparent and in the page flow, above anything a page fixes behind it. */
export function SiteHeader() {
  const { open } = useComment();
  const pathname = usePathname();
  return (
    <header className="pointer-events-none relative z-30 flex flex-wrap items-center justify-between gap-x-3 px-4 py-4 sm:px-10 sm:py-8 lg:px-16">
      <Link
        href="/"
        className="pointer-events-auto inline-flex min-h-11 items-center text-xl font-bold tracking-tight whitespace-nowrap sm:text-3xl"
      >
        {site.name}
      </Link>
      <nav
        aria-label="Main"
        className="pointer-events-auto flex items-center text-[0.9375rem] sm:text-xl"
      >
        <Link
          href="/about"
          aria-current={pathname === "/about" ? "page" : undefined}
          className={item}
        >
          About
        </Link>
        <button type="button" onClick={() => open()} className={item}>
          Say hi
        </button>
        <span className="sm:ml-5">
          <ThemeSwitch />
        </span>
      </nav>
    </header>
  );
}
