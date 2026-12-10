import { afterEach, describe, expect, it, vi } from "vitest";

import { site } from "@/content/site";
import { copy, copyList, hasTodo, isTodo, showTodos } from "@/lib/content/todo";

afterEach(() => {
  vi.unstubAllEnvs();
});

function productionBuild() {
  vi.stubEnv("NODE_ENV", "production");
  vi.stubEnv("NEXT_PUBLIC_SHOW_TODOS", "");
  vi.stubEnv("NEXT_PUBLIC_VERCEL_ENV", "");
}

describe("isTodo", () => {
  it("is true for any string that contains the marker", () => {
    expect(isTodo("TODO(feevol)")).toBe(true);
    expect(isTodo("TODO(feevol): contact email")).toBe(true);
    expect(isTodo("Draft line. TODO(feevol): confirm")).toBe(true);
  });

  it("is false for confirmed copy and for values that are not strings", () => {
    expect(isTodo("Built from Mindanao, for the world.")).toBe(false);
    expect(isTodo("TODO: something else")).toBe(false);
    expect(isTodo(null)).toBe(false);
    expect(isTodo(undefined)).toBe(false);
    expect(isTodo(42)).toBe(false);
  });
});

describe("showTodos", () => {
  it("shows unconfirmed copy in development and in tests", () => {
    vi.stubEnv("NODE_ENV", "development");
    expect(showTodos()).toBe(true);
    vi.stubEnv("NODE_ENV", "test");
    expect(showTodos()).toBe(true);
  });

  it("hides it in a production build", () => {
    productionBuild();
    expect(showTodos()).toBe(false);
  });

  it("shows it on a Vercel preview deploy", () => {
    productionBuild();
    vi.stubEnv("NEXT_PUBLIC_VERCEL_ENV", "preview");
    expect(showTodos()).toBe(true);
  });

  it("hides it on a Vercel production deploy", () => {
    productionBuild();
    vi.stubEnv("NEXT_PUBLIC_VERCEL_ENV", "production");
    expect(showTodos()).toBe(false);
  });

  it("lets NEXT_PUBLIC_SHOW_TODOS override everything else", () => {
    productionBuild();
    vi.stubEnv("NEXT_PUBLIC_SHOW_TODOS", "1");
    expect(showTodos()).toBe(true);

    vi.stubEnv("NODE_ENV", "development");
    vi.stubEnv("NEXT_PUBLIC_VERCEL_ENV", "preview");
    vi.stubEnv("NEXT_PUBLIC_SHOW_TODOS", "0");
    expect(showTodos()).toBe(false);
  });
});

describe("copy and copyList", () => {
  it("always returns confirmed copy and never returns a missing value", () => {
    productionBuild();
    expect(copy("From blueprint to airborne.")).toBe("From blueprint to airborne.");
    expect(copy(null)).toBeNull();
    expect(copy(undefined)).toBeNull();
  });

  it("keeps unconfirmed copy visible outside production", () => {
    expect(copy("TODO(feevol): duration")).toBe("TODO(feevol): duration");
    expect(copyList(["a", "TODO(feevol): b", null])).toEqual(["a", "TODO(feevol): b"]);
  });

  it("leaves unconfirmed copy out of a production build", () => {
    productionBuild();
    expect(copy("TODO(feevol): duration")).toBeNull();
    expect(copyList(["a", "TODO(feevol): b", "c"])).toEqual(["a", "c"]);
  });
});

describe("hasTodo", () => {
  it("finds a marker anywhere inside nested content", () => {
    expect(hasTodo({ a: ["fine", { b: "TODO(feevol): x" }] })).toBe(true);
    expect(hasTodo({ a: ["fine", { b: "also fine" }], c: 3, d: null })).toBe(false);
  });
});

describe("content/site.ts", () => {
  it("matches the facts Feevol has confirmed", () => {
    expect(site.links.linkedin).toBe("https://www.linkedin.com/in/feevolinto");
    expect(site.links.email).toBe("intofeevol@gmail.com");
    expect(site.roles).toHaveLength(5);
    expect(site.roleShortForms[site.roles[4]]).toBe("Community Lead, AWS SBG UPMin");
    expect(site.bio.startsWith("I'm Feevol, a developer who builds products end to end.")).toBe(
      true,
    );
    expect(site.horizon.contactPaths.map((path) => path.subject)).toEqual([
      "Hiring: ",
      "Collaboration: ",
      "Speaking invite: ",
    ]);
  });

  it("keys every section by its anchor id and builds the runway label from both labels", () => {
    expect(Object.keys(site.sections)).toEqual([
      "home",
      "work",
      "engine",
      "blueprint",
      "about",
      "horizon",
    ]);
    for (const [key, section] of Object.entries(site.sections)) {
      expect(section.id).toBe(key);
      expect(section.runwayLabel).toBe(`${section.aviation} / ${section.plain}`);
    }
  });

  it("derives the header links from the sections, with Contact for Horizon", () => {
    const labels = site.nav.map((key) => site.sections[key].navLabel ?? site.sections[key].plain);
    expect(labels).toEqual(["Work", "How I build", "How I design", "About", "Contact"]);
    expect(site.nav.map((key) => site.sections[key].id)).toEqual([...site.nav]);
  });
});
