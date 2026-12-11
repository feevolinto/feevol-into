import { readFileSync } from "node:fs";
import { join } from "node:path";

import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { INTRO_ATTRIBUTE, INTRO_PLAYING } from "@/components/intro/intro-state";
import { sectionHeadingId } from "@/components/layout/section-contract";
import { Hero } from "@/components/sections/Hero";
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

/** The split-flap rows on the board, without the role row's reduced-motion copy. */
const flapRows = (board: HTMLElement) =>
  Array.from(board.querySelectorAll<HTMLElement>("[data-split-flap]")).filter(
    (row) => !row.closest('[data-role-row="still"]'),
  );
const tilesOf = (row: Element | undefined) =>
  Array.from(row?.querySelectorAll("[data-flap]") ?? []);
/** The text a row settles on, blank tiles as spaces, trailing blanks dropped. */
const textOf = (row: Element | undefined) =>
  tilesOf(row)
    .map((tile) => tile.children[0]?.textContent || " ")
    .join("")
    .trimEnd();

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
    // Outside the tiles (hidden from assistive tech) the heading's only text is the name.
    const visible = heading.cloneNode(true) as HTMLElement;
    for (const hidden of visible.querySelectorAll('[aria-hidden="true"]')) hidden.remove();
    expect(visible.textContent).toBe(site.name);
    expect(section).toHaveAttribute("aria-labelledby", heading.id);
  });

  it("stacks the board rows: greeting, the two name rows, then the two role rows", () => {
    const { board } = renderHero();
    const rows = flapRows(board);
    expect(rows.map(textOf)).toEqual(["HI! I'M", "FEEVOL", "INTO", "DEVELOPER", ""]);
    // Greeting 12 tiles, name 6, role 16: the rows are one width, so the greeting's
    // tiles are half the name's.
    expect(rows.map((row) => tilesOf(row).length)).toEqual([12, 6, 6, 16, 16]);
    expect(within(board).getByText(site.greeting)).toHaveClass("visually-hidden");
    expect(rows[1]?.closest("h1")).not.toBeNull();
    expect(rows[2]?.closest("h1")).not.toBeNull();
    expect(rows[3]?.closest("[data-role-rotator]")).not.toBeNull();
    expect(rows[4]?.closest("[data-role-rotator]")).not.toBeNull();
    expect(site.hero.boardLines).toEqual(["FEEVOL", "INTO"]);
  });

  it("draws the greeting and name in amber and the roles in light", () => {
    const { board } = renderHero();
    const colours = flapRows(board).map(
      (row) => row.querySelector('[aria-hidden="true"]')?.className ?? "",
    );
    for (const colour of colours.slice(0, 3)) expect(colour).toContain("text-accent");
    for (const colour of colours.slice(3)) expect(colour).toContain("text-flap-ink");
  });

  it("has no dot-matrix left on the board", () => {
    const { board } = renderHero();
    expect(board.querySelector("[data-dot-matrix]")).toBeNull();
  });

  it("draws both name rows with the same tile count, so they share one tile size", () => {
    const { board } = renderHero();
    const [first, second] = Array.from(board.querySelectorAll("h1 [data-split-flap]"));
    const widest = Math.max(...site.hero.boardLines.map((line) => line.length));
    expect(first).toHaveStyle({ "--cols": String(widest) });
    expect(second).toHaveStyle({ "--cols": String(widest) });
    const rows = board.querySelector<HTMLElement>("h1")?.parentElement;
    expect(rows?.style.getPropertyValue("--name-cols")).toBe(String(widest));
    // The name's real text is the heading's, once.
    expect(board.querySelectorAll("h1 [data-split-flap] .visually-hidden")).toHaveLength(0);
  });

  it("flips every row in with CSS", () => {
    const { board } = renderHero();
    for (const row of flapRows(board)) {
      for (const tile of tilesOf(row)) {
        const lettered = tile.getAttribute("data-flap") === "char";
        expect(tile.querySelector('[class*="land"]') !== null).toBe(lettered);
      }
    }
  });

  it("sizes the rows from one board width, and animates nothing itself", () => {
    const css = readFileSync(join(process.cwd(), "components/sections/Hero.module.css"), "utf8");
    expect(css).toMatch(/\.rows \{[^}]*container-type: inline-size/);
    for (const row of ["greeting", "name", "roles"]) {
      expect(css).toMatch(new RegExp(`\\.${row} \\{[^}]*--flap-size: calc\\(var\\(--board-max\\)`));
    }
    expect(css).not.toMatch(/transition|@keyframes|animation/);
  });

  it("holds the board's flaps while the intro plays, by the selector the intro contract names", () => {
    const flapCss = readFileSync(join(process.cwd(), "components/ui/SplitFlap.module.css"), "utf8");
    const rule = new RegExp(
      `html\\[${INTRO_ATTRIBUTE}="${INTRO_PLAYING}"\\]\\) \\.fall,\\s*:global\\(html\\[${INTRO_ATTRIBUTE}="${INTRO_PLAYING}"\\]\\) \\.land \\{\\s*animation-play-state: paused;`,
    );
    expect(flapCss).toMatch(rule);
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
