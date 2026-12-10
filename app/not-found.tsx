import type { Metadata } from "next";
import Link from "next/link";

import { Container } from "@/components/layout/Container";
import { site } from "@/content/site";

export const metadata: Metadata = { title: site.notFound.title };

export default function NotFound() {
  return (
    <div className="section-y">
      <Container>
        <h1>{site.notFound.title}</h1>
        <p>{site.notFound.body}</p>
        <p>
          <Link href="/">{site.notFound.homeLink}</Link>
        </p>
      </Container>
    </div>
  );
}
