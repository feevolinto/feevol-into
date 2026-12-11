import { readFileSync } from "node:fs";
import { join } from "node:path";

import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { INTRO_ATTRIBUTE, INTRO_PLAYING } from "@/components/intro/intro-state";
import { sectionHeadingId } from "@/components/layout/section-contract";
import { Hero } from "@/components/sections/Hero";
import { dotMatrixColumns } from "@/components/ui/DotMatrix";
import { site } from "@/content/site";

// The portrait (an async Server Component behind a Suspense boundary) is covered by
// dot-portrait.test.tsx; a synchronous render leaves it out.
function renderHero() {
  const { container } = render(<Hero />);
  const section = container.firstElementChild as HTMLElement;
  const board = section.querySelector<HTMLElement>("[data-hero-board]");
  if (!board) throw new Error("no board");
  return { section, board };
}

const viewBoxOf = (element: Element | null) =>
  element?.querySelector("svg")?.getAttribute("viewBox");

describe("Hero", () => {
  it("is the home section with its runway label", () => {
    const { section } = renderHero();
    expect(section.tagName).toBe("SECTION");
    expect(section).toHaveAttribute("id", "home");
    expect(section).toHaveAttribute("data-runway-label", "DEPARTURE / Home");
  });

  it("has the page's only h1: the name as real text, focusable by script", () => {
    const { section } = renderHero();
    const headings = section.querySelectorAll("h1");
    expect(headings).toHaveLength(1);
    const heading = screen.getByRole("heading", { level: 1, name: "Feevol Into" });
    expect(site.name).toBe("Feevol Into");
    expect(heading).toHaveAttribute("id", sectionHeadingId("home"));
    expect(heading).toHaveAttribute("tabindex", "-1");
    expect(heading.querySelector(".visually-hidden")).toHaveTextContent(site.name);
    expect(heading.textContent).toBe(site.name);
    expect(section).toHaveAttribute("aria-labelledby", heading.id);
  });

  it("stacks the board rows: greeting, the two name rows, then the two role rows", () => {
    const { board } = renderHero();
    const rows = Array.from(board.querySelectorAll("[data-dot-matrix]")).filter(
      (row) => !row.closest('[data-role-row="still"]'),
    );
    const sizes = rows.map((row) => row.getAttribute("data-dot-matrix"));
    expect(sizes).toEqual(["sm", "lg", "lg", "sm", "sm"]);

    expect(viewBoxOf(rows[0] ?? null)).toBe(`0 0 ${dotMatrixColumns(site.greeting.length)} 7`);
    expect(within(board).getByText(site.greeting)).toHaveClass("visually-hidden");
    expect(rows[1]?.closest("h1")).not.toBeNull();
    expect(rows[2]?.closest("h1")).not.toBeNull();
    expect(rows[3]?.closest("[data-role-rotator]")).not.toBeNull();
    expect(rows[4]?.closest("[data-role-rotator]")).not.toBeNull();
    // The role area: two rows of 16 characters, whatever the role.
    expect(viewBoxOf(rows[3] ?? null)).toBe(`0 0 ${dotMatrixColumns(16)} 7`);
    expect(viewBoxOf(rows[4] ?? null)).toBe(`0 0 ${dotMatrixColumns(16)} 7`);
    expect(site.hero.boardLines).toEqual(["FEEVOL", "INTO"]);
  });

  it("draws both name rows on the same grid, so they share one dot size", () => {
    const { board } = renderHero();
    const [first, second] = Array.from(board.querySelectorAll('h1 [data-dot-matrix="lg"]'));
    const widest = Math.max(...site.hero.boardLines.map((line) => line.length));
    expect(viewBoxOf(first ?? null)).toBe(`0 0 ${dotMatrixColumns(widest)} 7`);
    expect(viewBoxOf(second ?? null)).toBe(viewBoxOf(first ?? null));
    // Neither row sets a pitch of its own: both take the one on the heading.
    expect(first?.getAttribute("style")).toBe(second?.getAttribute("style"));
    const rows = board.querySelector<HTMLElement>("h1")?.parentElement;
    expect(rows?.style.getPropertyValue("--name-dots")).toBe(String(dotMatrixColumns(widest)));
  });

  it("flickers every row in with CSS", () => {
    const { board } = renderHero();
    const lit = Array.from(
      board.querySelectorAll('[data-dot-matrix] g path:not([data-role-row="still"] path)'),
    );
    expect(lit.length).toBeGreaterThan(10);
    for (const glyph of lit) expect(glyph.getAttribute("class")).toContain("flicker");
  });

  it("holds the flicker while the intro plays, by the selector the intro contract names", () => {
    const css = readFileSync(join(process.cwd(), "components/sections/Hero.module.css"), "utf8");
    const rule = new RegExp(
      `html\\[${INTRO_ATTRIBUTE}="${INTRO_PLAYING}"\\]\\)? \\.board path \\{\\s*animation-play-state: paused;`,
    );
    expect(css).toMatch(rule);
    expect(css).not.toMatch(/transition|@keyframes/);
  });

  it("has the role row with every role as hidden text", () => {
    const { board } = renderHero();
    const roles = within(board).getByRole("group", { name: site.hero.rolesLabel });
    expect(
      within(roles)
        .getAllByRole("listitem")
        .map((item) => item.textContent),
    ).toEqual([...site.roles]);
  });

  it("links the two buttons to Work and Horizon, with labels from content", () => {
    const { section } = renderHero();
    const links = within(section).getAllByRole("link");
    expect(links.map((link) => [link.textContent, link.getAttribute("href")])).toEqual([
      ["View my work", "#work"],
      ["Get in touch", "#horizon"],
    ]);
    expect([site.hero.primaryCta.label, site.hero.secondaryCta.label]).toEqual([
      "View my work",
      "Get in touch",
    ]);
  });

  it("puts the terminal backdrop behind the content, hidden from assistive tech", () => {
    const { section } = renderHero();
    const backdrop = section.querySelector('[data-illustration="terminal-backdrop"]');
    expect(backdrop).not.toBeNull();
    expect(backdrop?.closest('[aria-hidden="true"]')).not.toBeNull();
    expect(backdrop?.closest("[data-hero-board]")).toBeNull();
  });
});
