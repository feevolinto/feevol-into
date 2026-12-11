import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import {
  HeroRoleRotator,
  ROLE_INTERVAL_MS,
  roleForRow,
  roleLines,
  rowColumns,
  wrapWords,
} from "@/components/sections/HeroRoleRotator";
import { site } from "@/content/site";

const LONG = "Community Lead, AWS Student Builder Group - UPMin";
const SHORT = "Community Lead, AWS SBG UPMin";
const STILL = site.hero.reducedMotionRole;

/** jsdom has no matchMedia. This one can be switched while a test runs. */
function stubReducedMotion(initial: boolean) {
  let matches = initial;
  const listeners = new Set<() => void>();
  vi.stubGlobal(
    "matchMedia",
    vi.fn((query: string) => ({
      media: query,
      get matches() {
        return matches;
      },
      addEventListener: (_: string, listener: () => void) => listeners.add(listener),
      removeEventListener: (_: string, listener: () => void) => listeners.delete(listener),
    })),
  );
  return (next: boolean) => {
    matches = next;
    act(() => listeners.forEach((listener) => listener()));
  };
}

function setTabHidden(hidden: boolean) {
  Object.defineProperty(document, "hidden", { configurable: true, get: () => hidden });
  act(() => {
    document.dispatchEvent(new Event("visibilitychange"));
  });
}

function renderRotator(props: Partial<Parameters<typeof HeroRoleRotator>[0]> = {}) {
  return render(
    <HeroRoleRotator
      roles={site.roles}
      shortForms={site.roleShortForms}
      reducedMotionRole={STILL}
      label={site.hero.rolesLabel}
      {...props}
    />,
  );
}

const group = () => screen.getByRole("group", { name: site.hero.rolesLabel });
const row = (name: "rotating" | "still") =>
  group().querySelector<HTMLElement>(`[data-role-row="${name}"]`);
/** The split-flap rows inside a role row. */
const flapRows = (element: Element | null | undefined) =>
  Array.from(element?.querySelectorAll("[data-split-flap]") ?? []);
/** The text one split-flap row settles on: its tiles' characters, blank tiles as spaces. */
const tileText = (flapRow: Element | undefined) =>
  Array.from(
    flapRow?.querySelectorAll("[data-flap]") ?? [],
    (tile) => tile.getAttribute("data-char") || " ",
  )
    .join("")
    .trimEnd();
/** What a role row shows: each of its rows' text, joined by "|". */
const drawn = (name: "rotating" | "still" = "rotating") =>
  flapRows(row(name)).map(tileText).join("|");
/** What a single row shows for `text`: the tiles are upper case. */
const fingerprint = (text: string) => text.toUpperCase();
/** The tile count of every split-flap row in a role row. */
const widths = (name: "rotating" | "still") =>
  flapRows(row(name)).map((flapRow) => flapRow.querySelectorAll("[data-flap]").length);
const tick = (ms = ROLE_INTERVAL_MS) => act(() => vi.advanceTimersByTime(ms));

beforeEach(() => {
  vi.useFakeTimers();
  stubReducedMotion(false);
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  Reflect.deleteProperty(document, "hidden");
});

describe("roleForRow and rowColumns", () => {
  it("keeps a role that fits and swaps a longer one for its short form", () => {
    expect(roleForRow("Developer", site.roleShortForms, 29)).toBe("Developer");
    expect(roleForRow(LONG, site.roleShortForms, 29)).toBe(SHORT);
    expect(roleForRow(LONG, site.roleShortForms, LONG.length)).toBe(LONG);
  });

  it("leaves a long role alone when it has no short form", () => {
    expect(roleForRow("Software Engineer", {}, 5)).toBe("Software Engineer");
  });

  it("sizes the row to the longest text after short forms", () => {
    expect(site.roleShortForms[LONG]).toBe(SHORT);
    expect(rowColumns([...site.roles, STILL], site.roleShortForms)).toBe(SHORT.length);
    expect(rowColumns(site.roles, {})).toBe(LONG.length);
  });
});

describe("wrapWords and roleLines", () => {
  it("wraps at word breaks, never inside a word", () => {
    expect(wrapWords("Tech Community Builder", 16)).toEqual(["Tech Community", "Builder"]);
    expect(wrapWords("Software Engineer", 16)).toEqual(["Software", "Engineer"]);
    expect(wrapWords("Developer", 16)).toEqual(["Developer"]);
    expect(wrapWords("Extraordinarily long", 8)).toEqual(["Extraordinarily", "long"]);
  });

  it("lays every role of the site out on two rows of 16 characters", () => {
    const lines = site.roles.map((role) => roleLines(role, site.roleShortForms, 16, 2));
    expect(lines).toEqual([
      ["Developer", ""],
      ["Builder", ""],
      ["Software", "Engineer"],
      ["Tech Community", "Builder"],
      ["Community Lead,", "AWS SBG UPMin"],
    ]);
    expect(roleLines(STILL, site.roleShortForms, 16, 2)).toEqual(["Developer &", "Builder"]);
    for (const line of lines.flat()) expect(line.length).toBeLessThanOrEqual(16);
  });

  it("uses the short form only when the full role does not fit the rows", () => {
    expect(wrapWords(LONG, 16).length).toBeGreaterThan(2);
    expect(roleLines(LONG, site.roleShortForms, 16, 2).join(" ")).toBe(SHORT);
    expect(roleLines(LONG, site.roleShortForms, 16, 4).join(" ").trim()).toBe(LONG);
  });

  it("keeps text that cannot fit whole, on the last row, and always returns every row", () => {
    expect(roleLines("One two three four", {}, 5, 2)).toEqual(["One", "two three four"]);
    expect(roleLines("", {}, 16, 2)).toEqual(["", ""]);
  });
});

describe("HeroRoleRotator on two rows", () => {
  it("always draws both rows at 16 tiles, so the block never changes size", () => {
    renderRotator({ cols: 16, rows: 2 });
    for (let step = 0; step <= site.roles.length; step += 1) {
      expect(widths("rotating")).toEqual([16, 16]);
      tick();
    }
    expect(widths("still")).toEqual([16, 16]);
  });

  it("wraps each role over the rows and leaves the second blank when it is not needed", () => {
    renderRotator({ cols: 16, rows: 2 });
    for (const role of site.roles) {
      const [first, second] = roleLines(role, site.roleShortForms, 16, 2);
      const rows = flapRows(row("rotating"));
      expect(tileText(rows[0])).toBe(fingerprint(first ?? ""));
      expect(tileText(rows[1])).toBe(fingerprint(second ?? ""));
      tick();
    }
  });

  it("draws the rows in light tiles", () => {
    renderRotator({ cols: 16, rows: 2 });
    for (const name of ["rotating", "still"] as const) {
      for (const flapRow of flapRows(row(name))) {
        expect(flapRow.querySelector('[aria-hidden="true"]')).toHaveClass("text-flap-ink");
      }
    }
  });

  it("flips both rows together", () => {
    renderRotator({ cols: 16, rows: 2 });
    tick(ROLE_INTERVAL_MS * 3); // "Tech Community" / "Builder"
    for (const flapRow of flapRows(row("rotating"))) {
      expect(flapRow.querySelector('[class*="land"]')).not.toBeNull();
    }
  });

  it("flips each tile from the last role's letter, and vacated tiles to blank", () => {
    renderRotator({ cols: 16, rows: 2 });
    tick(); // DEVELOPER -> BUILDER
    const tiles = Array.from(flapRows(row("rotating"))[0]?.querySelectorAll("[data-flap]") ?? []);
    const flipping = (tile: Element | undefined) => tile?.querySelector('[class*="land"]') !== null;
    // D -> B starts on the old D.
    expect(tiles[0]?.querySelector('[data-char="D"]')).not.toBeNull();
    expect(flipping(tiles[0])).toBe(true);
    // The E and R of DEVELOPER flip away to blank; tiles blank before and after stay still.
    expect(tiles[7]?.getAttribute("data-char")).toBe("");
    expect(flipping(tiles[7])).toBe(true);
    expect(flipping(tiles[8])).toBe(true);
    expect(flipping(tiles[9])).toBe(false);
  });

  it("shows the still role on two rows with reduced motion", () => {
    stubReducedMotion(true);
    renderRotator({ cols: 16, rows: 2 });
    expect(row("rotating")).toBeNull();
    expect(drawn("still")).toBe("DEVELOPER &|BUILDER");
  });
});

describe("HeroRoleRotator", () => {
  it("shows the first role, then the next one every 3000ms, in order", () => {
    renderRotator();
    const cols = SHORT.length;
    expect(ROLE_INTERVAL_MS).toBe(3000);

    for (const role of site.roles) {
      expect(drawn()).toBe(fingerprint(roleForRow(role, site.roleShortForms, cols)));
      tick(2999);
      expect(drawn()).toBe(fingerprint(roleForRow(role, site.roleShortForms, cols)));
      tick(1);
    }
  });

  it("loops back to the first role after the last", () => {
    renderRotator();
    const first = drawn();
    tick(ROLE_INTERVAL_MS * (site.roles.length - 1));
    expect(drawn()).not.toBe(first);
    tick();
    expect(drawn()).toBe(first);
  });

  it("draws the short form of a role that does not fit the row", () => {
    renderRotator();
    tick(ROLE_INTERVAL_MS * (site.roles.length - 1));
    expect(drawn()).toBe(fingerprint(SHORT));
    expect(drawn()).not.toBe(fingerprint(LONG));
  });

  it("draws the full role when the row is wide enough", () => {
    renderRotator({ cols: LONG.length });
    tick(ROLE_INTERVAL_MS * (site.roles.length - 1));
    expect(drawn()).toBe(fingerprint(LONG));
  });

  it("keeps the row the same width for every role", () => {
    renderRotator();
    for (let step = 0; step < site.roles.length; step += 1) {
      expect(widths("rotating")).toEqual([SHORT.length]);
      tick();
    }
    expect(widths("still")).toEqual([SHORT.length]);
  });

  it("flips the first role in twice a tile, with the board, and every later one once", () => {
    renderRotator();
    // The animated flaps of the first lettered tile: one landing flap per flip.
    const landings = () =>
      flapRows(row("rotating"))[0]
        ?.querySelector('[data-flap="char"]')
        ?.querySelectorAll('[class*="land"]').length;
    expect(landings()).toBe(2);
    tick();
    expect(landings()).toBe(1);
  });

  it("pauses while the pointer is over it and resumes when it leaves", () => {
    renderRotator();
    const first = drawn();

    fireEvent.pointerEnter(group(), { pointerType: "mouse" });
    expect(group()).toHaveAttribute("data-role-rotator", "paused");
    tick(ROLE_INTERVAL_MS * 3);
    expect(drawn()).toBe(first);

    fireEvent.pointerLeave(group(), { pointerType: "mouse" });
    tick(2999);
    expect(drawn()).toBe(first);
    tick(1);
    expect(drawn()).not.toBe(first);
  });

  it("is not held by a touch, which never leaves", () => {
    renderRotator();
    const first = drawn();
    fireEvent.pointerEnter(group(), { pointerType: "touch" });
    tick();
    expect(drawn()).not.toBe(first);
  });

  it("pauses while it has keyboard focus and resumes on blur", () => {
    renderRotator();
    const first = drawn();
    expect(group()).toHaveAttribute("tabindex", "0");

    act(() => group().focus());
    tick(ROLE_INTERVAL_MS * 3);
    expect(drawn()).toBe(first);

    act(() => group().blur());
    tick();
    expect(drawn()).not.toBe(first);
  });

  it("pauses while the tab is hidden and resumes when it is shown", () => {
    renderRotator();
    const first = drawn();

    setTabHidden(true);
    tick(ROLE_INTERVAL_MS * 3);
    expect(drawn()).toBe(first);

    setTabHidden(false);
    tick();
    expect(drawn()).not.toBe(first);
  });

  it("with reduced motion shows only the still role and never changes", () => {
    stubReducedMotion(true);
    renderRotator();

    expect(row("rotating")).toBeNull();
    const still = drawn("still");
    expect(still).not.toBe("");
    expect(still).toBe(fingerprint(STILL));
    expect(row("still")?.querySelector('[class*="flip"]')).toBeNull();

    tick(ROLE_INTERVAL_MS * 10);
    expect(row("rotating")).toBeNull();
    expect(drawn("still")).toBe(still);
    expect(vi.getTimerCount()).toBe(0);
  });

  it("stops when reduced motion is switched on while it runs", () => {
    const setReducedMotion = stubReducedMotion(false);
    renderRotator();
    setReducedMotion(true);
    expect(row("rotating")).toBeNull();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("keeps a CSS-only still row ready for reduced motion before JavaScript runs", () => {
    renderRotator();
    expect(row("rotating")).toHaveClass("motion-reduce:hidden");
    expect(row("still")).toHaveClass("hidden", "motion-reduce:flex");
  });

  it("gives screen readers every full role once, with no live region", () => {
    const { container } = renderRotator();
    const items = within(group()).getAllByRole("listitem");
    expect(items.map((item) => item.textContent)).toEqual([...site.roles]);
    expect(items[0]?.parentElement).toHaveClass("visually-hidden");

    tick(ROLE_INTERVAL_MS * 2);
    expect(within(group()).getAllByRole("listitem")).toHaveLength(site.roles.length);
    expect(container.querySelector("[aria-live], [role='status'], [role='alert']")).toBeNull();
    // The tiles are hidden, and add no second copy of the text.
    const tiles = container.querySelectorAll("[data-flap]");
    expect(tiles.length).toBeGreaterThan(0);
    for (const tile of tiles) expect(tile.closest('[aria-hidden="true"]')).not.toBeNull();
    expect(container.querySelectorAll("[data-split-flap] .visually-hidden")).toHaveLength(0);
  });

  it("does not start a timer for a single role", () => {
    renderRotator({ roles: ["Developer"] });
    expect(vi.getTimerCount()).toBe(0);
  });

  it("waits behind the intro and starts with the first role when the intro ends", async () => {
    document.documentElement.setAttribute("data-intro", "playing");
    try {
      renderRotator();
      const first = drawn();
      expect(group()).toHaveAttribute("data-role-rotator", "paused");
      tick(ROLE_INTERVAL_MS * 2);
      expect(drawn()).toBe(first);

      document.documentElement.removeAttribute("data-intro");
      await act(async () => {}); // the attribute change is observed in a microtask
      expect(group()).toHaveAttribute("data-role-rotator", "running");
      tick(2999);
      expect(drawn()).toBe(first);
      tick(1);
      expect(drawn()).not.toBe(first);
    } finally {
      document.documentElement.removeAttribute("data-intro");
    }
  });
});
