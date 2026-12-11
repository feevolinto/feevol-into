import Link from "next/link";

import { ThemeToggle } from "@/components/theme/ThemeToggle";
import { DotMatrix } from "@/components/ui/DotMatrix";
import { site } from "@/content/site";

import { HeaderShell } from "./HeaderShell";
import { MobileMenu, type MenuLink } from "./MobileMenu";

/**
 * The header's section links, derived from `site.nav` and `site.sections` (ruling
 * D-025). The label is `navLabel ?? plain`; the href starts at the home page, so the
 * links also work from a case study page.
 */
export function getNavLinks(): MenuLink[] {
  return site.nav.map((key) => {
    const section = site.sections[key];
    return { href: `/#${section.id}`, label: section.navLabel ?? section.plain };
  });
}

/** Site header (FI-040): the FVLNT badge, the section links, the theme toggle and the menu. */
export function Header() {
  const links = getNavLinks();

  return (
    <HeaderShell>
      <div className="page-container flex h-16 items-center justify-between gap-4">
        <Link
          href="/"
          aria-label={site.a11y.homeLink}
          className="inline-flex rounded-control bg-board px-2.5 py-2 no-underline"
        >
          <DotMatrix text={site.logo} size="sm" color="accent" animate="none" label={null} />
        </Link>

        <div className="flex items-center gap-2">
          <nav aria-label={site.a11y.mainNav} className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="inline-flex min-h-11 items-center rounded-control px-3 text-ink no-underline hover:bg-surface-muted"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <ThemeToggle
            switchToNightLabel={site.theme.switchToNight}
            switchToDawnLabel={site.theme.switchToDawn}
          />
          <MobileMenu
            links={links}
            openLabel={site.a11y.openMenu}
            closeLabel={site.a11y.closeMenu}
            navLabel={site.a11y.menuNav}
            className="lg:hidden"
          />
        </div>
      </div>
    </HeaderShell>
  );
}
