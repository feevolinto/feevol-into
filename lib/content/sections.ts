/**
 * The body of a case study has exactly five sections, in this order. Each starts with a
 * level-two heading whose text is the `heading` below.
 */
export const CASE_STUDY_SECTIONS = [
  { id: "mission", heading: "Mission" },
  { id: "blueprint", heading: "Blueprint" },
  { id: "systems-map", heading: "Systems map" },
  { id: "engine", heading: "Engine" },
  { id: "landing", heading: "Landing" },
] as const;

export type CaseStudySectionId = (typeof CASE_STUDY_SECTIONS)[number]["id"];

export type CaseStudySection = {
  id: CaseStudySectionId;
  /** The heading as written in the file, without the `## `. */
  heading: string;
  /** The MDX source under the heading. The heading line itself is not included. */
  source: string;
};

const EXPECTED = CASE_STUDY_SECTIONS.map((section) => `## ${section.heading}`).join(", ");

/**
 * Splits an MDX body into its five sections. Throws an `Error` whose message says what is
 * wrong (missing, misplaced, repeated or unknown section, empty section, text before the
 * first heading). Headings inside fenced code blocks are ignored.
 */
export function splitSections(body: string): CaseStudySection[] {
  const found: { heading: string; lines: string[] }[] = [];
  const preamble: string[] = [];
  let fence: string | null = null;

  for (const line of body.split(/\r?\n/)) {
    const fenceMatch = /^ {0,3}(`{3,}|~{3,})/.exec(line);
    if (fenceMatch?.[1] !== undefined) {
      const marker = fenceMatch[1];
      if (fence === null) fence = marker;
      else if (marker.startsWith(fence)) fence = null;
    }

    const headingMatch = fence === null ? /^##[ \t]+(.+?)[ \t]*#*[ \t]*$/.exec(line) : null;
    if (headingMatch?.[1] !== undefined) {
      found.push({ heading: headingMatch[1].trim(), lines: [] });
      continue;
    }

    const current = found.at(-1);
    if (current === undefined) preamble.push(line);
    else current.lines.push(line);
  }

  const headings = found.map((section) => section.heading);
  const problems: string[] = [];

  if (preamble.join("").trim() !== "") {
    problems.push(`there is text before the first section; the body must start with "## Mission"`);
  }
  for (const { heading } of CASE_STUDY_SECTIONS) {
    const count = headings.filter((candidate) => candidate === heading).length;
    if (count === 0) problems.push(`section "## ${heading}" is missing`);
    if (count > 1) problems.push(`section "## ${heading}" appears ${count} times`);
  }
  const known: readonly string[] = CASE_STUDY_SECTIONS.map((section) => section.heading);
  for (const heading of new Set(headings)) {
    if (!known.includes(heading)) {
      problems.push(`"## ${heading}" is not one of the five sections`);
    }
  }
  if (problems.length === 0) {
    const inOrder = CASE_STUDY_SECTIONS.every(
      (section, index) => headings[index] === section.heading,
    );
    if (!inOrder) {
      problems.push(
        `sections are out of order: found ${headings.map((h) => `## ${h}`).join(", ")}`,
      );
    }
  }

  const sections = found.map((section) => ({
    heading: section.heading,
    source: section.lines.join("\n").trim(),
  }));
  if (problems.length === 0) {
    for (const section of sections) {
      if (section.source === "") problems.push(`section "## ${section.heading}" is empty`);
    }
  }

  if (problems.length > 0) {
    throw new Error(
      `${problems.map((problem) => `  - ${problem}`).join("\n")}\n  Expected exactly, in this order: ${EXPECTED}.`,
    );
  }

  return CASE_STUDY_SECTIONS.map((expected, index) => {
    // Checked above: `sections` holds the five sections in this exact order.
    const section = sections[index] as { heading: string; source: string };
    return { id: expected.id, heading: section.heading, source: section.source };
  });
}
