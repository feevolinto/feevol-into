import { render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { Horizon, horizonLinks, mailtoHref } from "@/components/sections/Horizon";
import { site } from "@/content/site";

afterEach(() => {
  vi.unstubAllEnvs();
});

const EMAIL = site.links.email;

describe("Horizon section", () => {
  it("is a <section> with the anchor id, runway label and a focusable heading", () => {
    const { container } = render(<Horizon />);
    const root = container.firstElementChild;
    const heading = container.querySelector("#horizon-heading");

    expect(root?.tagName).toBe("SECTION");
    expect(root).toHaveAttribute("id", "horizon");
    expect(root).toHaveAttribute("data-runway-label", "HORIZON / What's next");
    expect(root).toHaveAttribute("aria-labelledby", "horizon-heading");
    expect(heading?.tagName).toBe("H2");
    expect(heading).toHaveAttribute("tabindex", "-1");
  });

  it("makes the motto the heading, at display size", () => {
    const { container } = render(<Horizon />);
    const heading = container.querySelector("#horizon-heading");

    expect(heading?.textContent).toBe("Think Beyond. Build Without Limits.");
    expect(heading?.className).toContain("text-display");
  });

  it("draws the horizon scene behind the content, hidden from assistive tech", () => {
    const { container } = render(<Horizon />);
    const scene = container.querySelector('[data-illustration="horizon-scene"]');

    expect(scene).not.toBeNull();
    expect(scene?.closest('[aria-hidden="true"]')).not.toBeNull();
    expect(container.querySelector('[data-horizon="clearance"]')).toHaveAttribute(
      "aria-hidden",
      "true",
    );
  });

  it("shows the contact intro without its draft prefix", () => {
    const { container } = render(<Horizon />);
    const intro = container.querySelector('p[data-todo="draft"]');

    expect(intro?.textContent).toMatch(/^Hiring, building something/);
    expect(container.textContent).not.toContain("TODO(feevol)");
  });

  it("has three contact cards, each one mailto link with its subject encoded", () => {
    const { container } = render(<Horizon />);
    const cards = [...container.querySelectorAll('[data-horizon="contact"] > li')];
    const links = cards.map((card) => {
      const anchors = card.querySelectorAll("a");
      return { count: anchors.length, text: anchors[0]?.textContent, href: anchors[0]?.href };
    });

    expect(links).toEqual([
      { count: 1, text: "Hire me", href: `mailto:${EMAIL}?subject=Hiring%3A%20` },
      { count: 1, text: "Build with me", href: `mailto:${EMAIL}?subject=Collaboration%3A%20` },
      {
        count: 1,
        text: "Invite me to speak",
        href: `mailto:${EMAIL}?subject=Speaking%20invite%3A%20`,
      },
    ]);
  });

  it("links to GitHub, LinkedIn and email", () => {
    const { container } = render(<Horizon />);
    const links = [...container.querySelectorAll('[data-horizon="links"] a')].map((link) => [
      link.textContent,
      link.getAttribute("href"),
    ]);

    expect(links).toEqual([
      ["GitHub", site.links.github],
      ["LinkedIn", site.links.linkedin],
      ["Email", `mailto:${EMAIL}`],
    ]);
  });

  it("leaves the draft out of a production build and keeps the motto, cards and links", () => {
    vi.stubEnv("NEXT_PUBLIC_SHOW_TODOS", "0");
    const { container } = render(<Horizon />);

    expect(container.querySelectorAll("[data-todo]")).toHaveLength(0);
    expect(container.querySelector("#horizon-heading")?.textContent).toBe(site.motto);
    expect(container.querySelectorAll('[data-horizon="contact"] a')).toHaveLength(3);
    expect(container.querySelectorAll('[data-horizon="links"] a')).toHaveLength(3);
    expect(container.textContent).not.toContain("TODO(feevol)");
  });
});

describe("mailtoHref", () => {
  it("encodes the subject, keeping its trailing space", () => {
    expect(mailtoHref("a@example.com", "Hiring: ")).toBe(
      "mailto:a@example.com?subject=Hiring%3A%20",
    );
    expect(mailtoHref("a@example.com", "Q&A? ")).toBe("mailto:a@example.com?subject=Q%26A%3F%20");
    expect(mailtoHref("a@example.com")).toBe("mailto:a@example.com");
  });
});

describe("horizonLinks", () => {
  it("never turns a value that is still a TODO into a link", () => {
    const links = horizonLinks({
      github: "https://github.com/example",
      linkedin: "TODO(feevol): LinkedIn URL",
      email: "TODO(feevol): contact email",
    });

    expect(links).toEqual([{ key: "github", href: "https://github.com/example", label: "GitHub" }]);
  });
});
