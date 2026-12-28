import type { Metadata } from "next";
import Link from "next/link";

import { pillButton } from "@/components/ui/Pill";

export const metadata: Metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <main id="content" tabIndex={-1} className="px-4 py-24 text-center">
      <h1 className="text-4xl sm:text-6xl">This page doesn’t exist.</h1>
      <Link href="/" className={`${pillButton} mt-8`}>
        Go to the home page
      </Link>
    </main>
  );
}
