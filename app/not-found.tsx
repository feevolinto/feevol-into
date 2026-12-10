import type { Metadata } from "next";
import Link from "next/link";

import { Container } from "@/components/layout/Container";
import { shell } from "@/content/sections";

export const metadata: Metadata = { title: shell.notFound.title };

export default function NotFound() {
  return (
    <div className="py-20 lg:py-32">
      <Container>
        <h1>{shell.notFound.title}</h1>
        <p>{shell.notFound.body}</p>
        <p>
          <Link href="/">{shell.notFound.homeLink}</Link>
        </p>
      </Container>
    </div>
  );
}
