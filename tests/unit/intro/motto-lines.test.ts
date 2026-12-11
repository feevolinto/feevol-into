import { describe, expect, it } from "vitest";

import { mottoLines } from "@/components/intro/IntroScene";
import { site } from "@/content/site";

describe("mottoLines", () => {
  it("puts one sentence per line on a wide screen", () => {
    expect(mottoLines(site.motto, false)).toEqual(["Think Beyond.", "Build Without Limits."]);
  });

  it("wraps to short lines on a narrow screen, never inside a word", () => {
    const lines = mottoLines(site.motto, true);
    expect(lines).toEqual(["Think", "Beyond.", "Build", "Without", "Limits."]);
    expect(lines.join(" ")).toBe(site.motto);
  });

  it("keeps a motto with no sentence break on one line", () => {
    expect(mottoLines("Build", false)).toEqual(["Build"]);
    expect(mottoLines("", true)).toEqual([]);
  });
});
