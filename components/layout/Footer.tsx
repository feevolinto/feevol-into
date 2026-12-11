import { site } from "@/content/site";
import { isTodo } from "@/lib/content/todo";

import { Container } from "./Container";

/** The footer's links. A value Feevol has not confirmed renders no link, in any build. */
export function getFooterLinks(links: {
  github: string;
  linkedin: string;
  email: string;
}): { key: "github" | "linkedin" | "email"; href: string; label: string }[] {
  const labels = site.horizon.linkLabels;
  const all = [
    { key: "github", href: links.github, label: labels.github, raw: links.github },
    { key: "linkedin", href: links.linkedin, label: labels.linkedin, raw: links.linkedin },
    { key: "email", href: `mailto:${links.email}`, label: labels.email, raw: links.email },
  ] as const;

  return all
    .filter((link) => link.raw !== "" && !isTodo(link.raw))
    .map(({ key, href, label }) => ({ key, href, label }));
}

/** Site footer (FI-040): the motto, the profile and email links, and the copyright line. */
export function Footer() {
  const links = getFooterLinks(site.links);

  return (
    <footer className="border-t border-border py-12">
      <Container className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col gap-2">
          <p className="text-h3 font-semibold text-brand">{site.motto}</p>
          <p className="text-mono text-ink-muted">{site.footer.copyright}</p>
        </div>
        {links.length === 0 ? null : (
          <nav aria-label={site.footer.linksNav}>
            <ul className="flex flex-wrap gap-x-6 gap-y-2">
              {links.map((link) => (
                <li key={link.key}>
                  <a href={link.href} className="inline-flex min-h-11 items-center">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </Container>
    </footer>
  );
}
