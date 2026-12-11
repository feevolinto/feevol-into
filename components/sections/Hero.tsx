import { type CSSProperties, Suspense } from "react";

import { Section } from "@/components/layout/Section";
import { sectionHeadingProps } from "@/components/layout/section-contract";
import { Button } from "@/components/ui/Button";
import { SplitFlap } from "@/components/ui/SplitFlap";
import { site } from "@/content/site";
import { TerminalBackdrop } from "@/illustrations/TerminalBackdrop";

import styles from "./Hero.module.css";
import { HeroDotPortrait } from "./HeroDotPortrait";
import { HeroRoleRotator } from "./HeroRoleRotator";

/**
 * Hero (FI-020): the departure board next to the portrait.
 *
 * Layout
 * - From 1024px: 12 columns. The board takes 7, the portrait 5, and the portrait is
 *   pulled left by 10% of its column so it overlaps the board's right edge. The board
 *   keeps that strip free with extra padding on the right.
 * - Below 1024px: the board, the buttons, then the portrait, stacked.
 *
 * Tile sizes (Hero.module.css). The board is one split-flap display (D-055, D-057,
 * D-058). Every row is exactly as wide as the board's rows wrapper, up to a cap, so the
 * rows line up on both edges, and the tile pitch follows from each row's tile count:
 * - greeting: 12 tiles ("HI! I'M" and blank tiles), half the name's pitch;
 * - name: 6 tiles, the widest name row. "INTO" is padded to 6, so both name rows
 *   always share one tile size;
 * - role: two rows of 16 tiles in `light`, wrapping at word breaks.
 *
 * Real text. The <h1> wraps the two name rows and holds the visually hidden name, so
 * a focus ring moved to the heading is visible around the name. The role row brings
 * its own visually hidden list of every role.
 *
 * Flip. SplitFlap flips every row into place with CSS only, so there is no JavaScript
 * for it, and holds it while <html> has `data-intro="playing"` (D-048).
 */

/** Tiles across the greeting row: twice the name's, so its tiles are half the size. */
const GREETING_COLS = 12;
/** The role area: two rows of 16 tiles, as wide as the name rows. */
const ROLE_COLS = 16;
const ROLE_ROWS = 2;

export function Hero() {
  const { boardLines, primaryCta, secondaryCta } = site.hero;
  const nameCols = Math.max(...boardLines.map((line) => line.length));
  const tiles = {
    "--greeting-cols": GREETING_COLS,
    "--name-cols": nameCols,
    "--role-cols": ROLE_COLS,
  } as CSSProperties;

  return (
    <Section sectionKey="home" background={<TerminalBackdrop className="h-full w-full" />}>
      <div className="grid items-center gap-y-12 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div
            className={`${styles.board} rounded-card bg-board p-4 shadow-hard sm:p-8 lg:py-10 lg:pr-[14%] lg:pl-10`}
            data-hero-board=""
          >
            <div className={`${styles.rows} flex flex-col`} style={tiles}>
              <SplitFlap text={site.greeting} cols={GREETING_COLS} className={styles.greeting} />
              {/* The tiles' hard shadows would cover a ring at the usual 2px offset, so
                  the heading's ring sits 8px out, its backing filling the gap. */}
              <h1
                {...sectionHeadingProps("home")}
                className={`${styles.name} flex flex-col focus-visible:shadow-[0_0_0_8px_var(--focus-backing)] focus-visible:outline-offset-8`}
              >
                <span className="visually-hidden">{site.name}</span>
                {boardLines.map((line) => (
                  <SplitFlap key={line} text={line} cols={nameCols} label={null} />
                ))}
              </h1>
              <HeroRoleRotator
                roles={site.roles}
                shortForms={site.roleShortForms}
                reducedMotionRole={site.hero.reducedMotionRole}
                label={site.hero.rolesLabel}
                cols={ROLE_COLS}
                rows={ROLE_ROWS}
                className={styles.roles}
              />
            </div>
          </div>
          <div className="mt-8 flex flex-wrap gap-4">
            <Button variant="primary" href={primaryCta.href}>
              {primaryCta.label}
            </Button>
            <Button variant="secondary" href={secondaryCta.href}>
              {secondaryCta.label}
            </Button>
          </div>
        </div>
        <div className="relative mx-auto w-full max-w-md lg:z-10 lg:col-span-5 lg:-ml-[10%] lg:w-[110%] lg:max-w-none">
          {/* PhotoSlot is an async Server Component. The boundary costs nothing in the
              prerendered page (the portrait is in the HTML) and lets the section render
              in synchronous unit tests, which cannot wait for it. */}
          <Suspense>
            {/* A surface ring under the hard shadow: with the photo in, the panel is the
                board's own black, and the ring keeps the overlapping edge visible. */}
            <HeroDotPortrait className="rounded-card shadow-[0_0_0_6px_var(--surface),8px_8px_0_6px_var(--shadow)]" />
          </Suspense>
        </div>
      </div>
    </Section>
  );
}
