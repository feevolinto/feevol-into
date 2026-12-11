import { act, fireEvent, render, within } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { Footer, getFooterLinks } from "@/components/layout/Footer";
import { getNavLinks, Header } from "@/components/layout/Header";
import { HEADER_ALWAYS_VISIBLE_BELOW, nextHeaderHidden } from "@/components/layout/header-scroll";
import { DESKTOP_QUERY, MobileMenu } from "@/components/layout/MobileMenu";
import { site } from "@/content/site";

const NAV = [
  { href: "/#work", label: "Work", eyebrow: "FLIGHT LOG" },
  { href: "/#engine", label: "How I build", eyebrow: "ENGINE" },
  { href: "/#blueprint", label: "How I design", eyebrow: "BLUEPRINT" },
  { href: "/#about", label: "About", eyebrow: "FLIGHT DECK" },
  { href: "/#horizon", label: "Contact", eyebrow: "HORIZON" },
];
const PLAIN_NAV = NAV.map(({ href, label }) => ({ href, label }));
const FOOTER_LINKS = [
  { key: "github", href: "https://example.com/profile", label: "GitHub" },
  { key: "email", href: "mailto:someone@example.com", label: "Email" },
];

// jsdom does not implement modal dialogs; these stand in for showModal() and close().
beforeEach(() => {
  HTMLDialogElement.prototype.showModal = function showModal(this: HTMLDialogElement) {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function close(this: HTMLDialogElement) {
    this.removeAttribute("open");
    this.dispatchEvent(new Event("close"));
  };
  document.documentElement.style.overflow = "";
});

describe("header links", () => {
  it("come from site.nav: Work, How I build, How I design, About, Contact", () => {
    expect(getNavLinks()).toEqual(NAV);
  });
});

describe("Header", () => {
  it("has the FVLNT badge linking to the top, with a real accessible name", () => {
    const { container } = render(<Header />);
    const logo = container.querySelector("header a");
    // The sheet keeps the header row: the badge and the theme toggle appear in it too.
    const dialog = container.querySelector("dialog") as HTMLElement;
    expect(dialog.querySelector('a[href="/"]')).toHaveAccessibleName(site.a11y.homeLink);
    expect(
      within(dialog).getByRole("button", { name: site.theme.switchToNight, hidden: true }),
    ).toBeInTheDocument();

    expect(logo).toHaveAttribute("href", "/");
    expect(logo).toHaveAccessibleName(site.a11y.homeLink);
    expect(logo?.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });

  it("lists the section links in a nav named apart from the runway's", () => {
    const { getByRole } = render(<Header />);
    const nav = getByRole("navigation", { name: site.a11y.mainNav });
    const links = within(nav)
      .getAllByRole("link")
      .map((link) => ({ href: link.getAttribute("href"), label: link.textContent }));

    expect(links).toEqual(PLAIN_NAV);
    expect(site.a11y.mainNav).not.toBe(site.a11y.runwayNav);
    expect(site.a11y.menuNav).not.toBe(site.a11y.runwayNav);
  });

  it("has the theme toggle with its label from content", () => {
    const { getByRole } = render(<Header />);
    expect(getByRole("button", { name: site.theme.switchToNight })).toBeInTheDocument();
  });

  it("shows again when focus moves into it", () => {
    const { container, getByRole } = render(<Header />);
    const header = container.querySelector("header") as HTMLElement;

    vi.stubGlobal("requestAnimationFrame", (callback: () => void) => {
      callback();
      return 1;
    });
    Object.defineProperty(window, "scrollY", { value: 600, configurable: true });
    act(() => {
      window.dispatchEvent(new Event("scroll"));
    });
    expect(header).toHaveAttribute("data-hidden");

    act(() => getByRole("button", { name: site.theme.switchToNight }).focus());
    expect(header).not.toHaveAttribute("data-hidden");

    Object.defineProperty(window, "scrollY", { value: 0, configurable: true });
    vi.unstubAllGlobals();
  });
});

describe("nextHeaderHidden", () => {
  it("hides on scroll down and returns on scroll up", () => {
    expect(nextHeaderHidden(false, 500, 600)).toBe(true);
    expect(nextHeaderHidden(true, 600, 500)).toBe(false);
  });

  it("always shows near the top", () => {
    expect(nextHeaderHidden(true, 0, HEADER_ALWAYS_VISIBLE_BELOW - 1)).toBe(false);
    expect(nextHeaderHidden(false, 0, HEADER_ALWAYS_VISIBLE_BELOW - 1)).toBe(false);
  });

  it("ignores tiny movements", () => {
    expect(nextHeaderHidden(false, 500, 503)).toBe(false);
    expect(nextHeaderHidden(true, 500, 497)).toBe(true);
  });
});

describe("MobileMenu", () => {
  function setup() {
    const view = render(
      <MobileMenu
        links={NAV}
        footerLinks={FOOTER_LINKS}
        openLabel="Open menu"
        closeLabel="Close menu"
        navLabel="Menu"
        footerNavLabel="Elsewhere"
      />,
    );
    const button = view.getByRole("button", { name: "Open menu" });
    const dialog = view.container.querySelector("dialog") as HTMLDialogElement;
    return { ...view, button, dialog };
  }

  it("exposes its open state on the button", () => {
    const { button, dialog } = setup();
    expect(button).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(button);
    expect(button).toHaveAttribute("aria-expanded", "true");
    expect(dialog).toHaveAttribute("open");
    expect(document.documentElement.style.overflow).toBe("hidden");
  });

  it("holds the same links as the header", () => {
    const { button, dialog } = setup();
    fireEvent.click(button);
    const links = [...dialog.querySelectorAll('nav[aria-label="Menu"] a')].map((link) => ({
      href: link.getAttribute("href"),
      label: link.querySelector("span:last-child")?.textContent,
      eyebrow: link.querySelector("span:first-child")?.textContent,
    }));
    const footer = [...dialog.querySelectorAll('nav[aria-label="Elsewhere"] a')].map((link) =>
      link.getAttribute("href"),
    );

    // Each link carries its aviation label above the plain one.
    expect(links).toEqual(NAV);
    expect(footer).toEqual(FOOTER_LINKS.map((link) => link.href));
  });

  it("closes from the close button and from a link, and releases the page", () => {
    const { button, dialog } = setup();

    fireEvent.click(button);
    fireEvent.click(within(dialog).getByRole("button", { name: "Close menu", hidden: true }));
    expect(dialog).not.toHaveAttribute("open");
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(document.documentElement.style.overflow).toBe("");

    fireEvent.click(button);
    fireEvent.click(dialog.querySelector('a[href="/#about"]') as HTMLElement);
    expect(dialog).not.toHaveAttribute("open");
    expect(button).toHaveAttribute("aria-expanded", "false");
  });

  it("resets when the browser closes it (Esc fires the dialog's close event)", () => {
    const { button, dialog } = setup();
    fireEvent.click(button);

    act(() => {
      dialog.removeAttribute("open");
      dialog.dispatchEvent(new Event("close"));
    });
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(document.documentElement.style.overflow).toBe("");
  });

  it("closes when the viewport grows to the desktop layout, so the page is never left inert", () => {
    let onChange: ((event: { matches: boolean }) => void) | null = null;
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: false,
      media: query,
      addEventListener: (_type: string, listener: (event: { matches: boolean }) => void) => {
        onChange = listener;
      },
      removeEventListener: () => {},
    }));
    const { button, dialog } = setup();
    fireEvent.click(button);
    Object.defineProperty(dialog, "open", {
      get: () => dialog.hasAttribute("open"),
      configurable: true,
    });

    // Shrinking further does nothing.
    act(() => onChange?.({ matches: false }));
    expect(dialog).toHaveAttribute("open");

    // Rotating a tablet or widening the window past 1024px closes the sheet.
    act(() => onChange?.({ matches: true }));
    expect(dialog).not.toHaveAttribute("open");
    expect(button).toHaveAttribute("aria-expanded", "false");
    expect(document.documentElement.style.overflow).toBe("");
    expect(DESKTOP_QUERY).toBe("(min-width: 64rem)");

    vi.unstubAllGlobals();
  });

  it("wraps Tab at both ends so focus stays in the sheet", () => {
    const { button, dialog } = setup();
    fireEvent.click(button);
    const items = dialog.querySelectorAll<HTMLElement>("a[href], button");
    const first = items[0] as HTMLElement;
    const last = items[items.length - 1] as HTMLElement;

    last.focus();
    fireEvent.keyDown(last, { key: "Tab" });
    expect(document.activeElement).toBe(first);

    fireEvent.keyDown(first, { key: "Tab", shiftKey: true });
    expect(document.activeElement).toBe(last);
  });
});

describe("Footer", () => {
  it("shows the motto, the three links and the copyright line", () => {
    const { getByText, getByRole } = render(<Footer />);
    const links = within(getByRole("navigation", { name: site.footer.linksNav }))
      .getAllByRole("link")
      .map((link) => [link.textContent, link.getAttribute("href")]);

    expect(getByText("Think Beyond. Build Without Limits.")).toBeInTheDocument();
    expect(getByText("© 2026 Feevol Into")).toBeInTheDocument();
    expect(links).toEqual([
      ["GitHub", "https://github.com/feevolinto"],
      ["LinkedIn", "https://www.linkedin.com/in/feevolinto"],
      ["Email", "mailto:intofeevol@gmail.com"],
    ]);
  });

  it("renders no link for a value that is still TODO(feevol)", () => {
    const links = getFooterLinks({
      github: "https://github.com/feevolinto",
      linkedin: "TODO(feevol): LinkedIn URL",
      email: "TODO(feevol): contact email",
    });

    expect(links.map((link) => link.key)).toEqual(["github"]);
    expect(JSON.stringify(links)).not.toContain("TODO(feevol)");
  });
});
