import { act, render } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { About, splitRecognition } from "@/components/sections/About";
import { AboutStatValue, countAt, parseStat } from "@/components/sections/AboutStatValue";
import { site } from "@/content/site";

// PhotoSlot is an async Server Component, which a synchronous test render cannot resolve.
vi.mock("@/components/ui/PhotoSlot", () => ({
  PhotoSlot: (props: { id: string; ratio?: string; label: string; alt?: string }) => (
    <div data-photo-slot={props.id} data-ratio={props.ratio} data-label={props.label} />
  ),
}));

describe("About section", () => {
  it("is a <section> with the anchor id, runway label and a focusable heading", () => {
    const { container } = render(<About />);
    const root = container.firstElementChild;
    const heading = container.querySelector("#about-heading");

    expect(root?.tagName).toBe("SECTION");
    expect(root).toHaveAttribute("id", "about");
    expect(root).toHaveAttribute("data-runway-label", "FLIGHT DECK / About");
    expect(heading?.tagName).toBe("H2");
    expect(heading).toHaveAttribute("tabindex", "-1");
    expect(container.querySelectorAll("h1")).toHaveLength(0);
  });

  it("shows the bio, then the systems paragraph without its draft prefix", () => {
    const { container, getByText } = render(<About />);
    const paragraphs = [...container.querySelectorAll("p")].map((p) => p.textContent);

    expect(getByText(site.bio)).toBeInTheDocument();
    const systems = container.querySelector('p[data-todo="draft"]');
    expect(systems?.textContent).toMatch(/^I think in systems\./);
    expect(paragraphs.indexOf(site.bio)).toBeLessThan(
      paragraphs.indexOf(systems?.textContent ?? ""),
    );
    expect(container.textContent).not.toContain("TODO(feevol)");
  });

  it("shows the four community stats with their final values", () => {
    const { container } = render(<About />);
    const tiles = [...container.querySelectorAll("dl > div")].map((tile) => ({
      value: tile.querySelector("dd")?.textContent,
      label: tile.querySelector("dt")?.textContent,
    }));

    expect(tiles).toEqual([
      { value: "900+", label: "members" },
      { value: "25+", label: "events run" },
      { value: "400", label: "attendees at AWS Student Community Day Mindanao" },
      { value: "1 year", label: "as lead" },
    ]);
  });

  it("puts IMG-22 and IMG-23 at 3:2 and IMG-25 at 4:3 through PhotoSlot", () => {
    const { container } = render(<About />);
    const slots = [...container.querySelectorAll("[data-photo-slot]")].map((slot) => [
      slot.getAttribute("data-photo-slot"),
      slot.getAttribute("data-ratio"),
    ]);

    expect(slots).toEqual([
      ["IMG-22", "3/2"],
      ["IMG-23", "3/2"],
      ["IMG-25", "4/3"],
    ]);
  });

  it("lists the recognition and ends on the closing line", () => {
    const { container, getByText } = render(<About />);
    const items = [...container.querySelectorAll('[data-about="recognition"] li')].map((item) =>
      [...item.querySelectorAll("span")].map((span) => span.textContent),
    );

    expect(items).toEqual([
      ["Nominee, Community Builder", "Davao Startup Week"],
      ["Speaker", "AWS Community Day Davao"],
    ]);
    expect(splitRecognition("No dash here")).toEqual({ title: "No dash here", detail: null });
    expect(getByText("Built from Mindanao, for the world.")).toBeInTheDocument();
  });

  it("links to the community case study only when its page exists", () => {
    const { container } = render(<About />);
    const links = [...container.querySelectorAll("a")].map((link) => link.getAttribute("href"));

    // content/projects/aws-sbg-upmin.mdx arrives with FI-034; until then no link, so no 404.
    expect(links.every((href) => href === "/work/aws-sbg-upmin")).toBe(true);
  });
});

describe("parseStat and countAt", () => {
  it("splits the number from what follows it", () => {
    expect(parseStat("900+")).toEqual({ target: 900, suffix: "+" });
    expect(parseStat("25+")).toEqual({ target: 25, suffix: "+" });
    expect(parseStat("400")).toEqual({ target: 400, suffix: "" });
    expect(parseStat("1 year")).toEqual({ target: 1, suffix: " year" });
    expect(parseStat("many")).toBeNull();
  });

  it("goes from 0 to the target and never past it", () => {
    expect(countAt(900, 0)).toBe(0);
    expect(countAt(900, 1)).toBe(900);
    expect(countAt(900, 5)).toBe(900);
    expect(countAt(900, -1)).toBe(0);
    for (let step = 0; step <= 20; step += 1) {
      expect(countAt(25, step / 20)).toBeLessThanOrEqual(25);
      expect(Number.isInteger(countAt(25, step / 20))).toBe(true);
    }
  });
});

describe("AboutStatValue", () => {
  type Callback = (entries: { isIntersecting: boolean }[]) => void;
  let report: Callback | null = null;
  let frames: ((now: number) => void)[] = [];
  let reducedMotion = false;

  beforeEach(() => {
    report = null;
    frames = [];
    reducedMotion = false;
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(callback: Callback) {
          report = callback;
        }
        observe() {}
        disconnect() {}
      },
    );
    vi.stubGlobal("matchMedia", () => ({ matches: reducedMotion }));
    vi.stubGlobal("requestAnimationFrame", (callback: (now: number) => void) => {
      frames.push(callback);
      return frames.length;
    });
    vi.stubGlobal("cancelAnimationFrame", () => {});
    vi.spyOn(performance, "now").mockReturnValue(0);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  function runFrame(now: number) {
    const frame = frames.shift();
    act(() => frame?.(now));
  }

  it("renders the final value first, as the server does", () => {
    const { container } = render(<AboutStatValue value="900+" />);
    expect(container.textContent).toBe("900+");
  });

  it("keeps the final value in the page until the count starts", () => {
    const { container } = render(<AboutStatValue value="900+" />);

    act(() => report?.([{ isIntersecting: false }]));
    // Not scrolled to yet: print and full-page captures must show the real number.
    expect(container.textContent).toBe("900+");
    expect(container.querySelector('[aria-hidden="true"]')).toBeNull();
  });

  it("counts up from zero once it scrolls into view and ends on the exact value", () => {
    const { container } = render(<AboutStatValue value="900+" />);

    act(() => report?.([{ isIntersecting: false }]));
    act(() => report?.([{ isIntersecting: true }]));
    expect(container.querySelector('[aria-hidden="true"]')?.textContent).toBe("0+");
    // Screen readers still get the final value.
    expect(container.querySelector(".visually-hidden")?.textContent).toBe("900+");

    runFrame(450);
    const midway = container.querySelector('[aria-hidden="true"]')?.textContent ?? "";
    expect(midway).toMatch(/^\d+\+$/);
    expect(Number.parseInt(midway, 10)).toBeGreaterThan(0);
    expect(Number.parseInt(midway, 10)).toBeLessThan(900);

    runFrame(900);
    expect(container.textContent).toBe("900+");
    expect(container.querySelector('[aria-hidden="true"]')).toBeNull();
    expect(frames).toHaveLength(0);
  });

  it("does not count when it is already on screen at load", () => {
    const { container } = render(<AboutStatValue value="25+" />);

    act(() => report?.([{ isIntersecting: true }]));
    expect(container.textContent).toBe("25+");
    expect(frames).toHaveLength(0);
  });

  it("does not count with reduced motion", () => {
    reducedMotion = true;
    const { container } = render(<AboutStatValue value="400" />);

    expect(report).toBeNull();
    expect(container.textContent).toBe("400");
  });

  it("leaves '1 year' and values without a number alone", () => {
    const year = render(<AboutStatValue value="1 year" />);
    expect(report).toBeNull();
    expect(year.container.textContent).toBe("1 year");

    const words = render(<AboutStatValue value="many" />);
    expect(report).toBeNull();
    expect(words.container.textContent).toBe("many");
  });
});
