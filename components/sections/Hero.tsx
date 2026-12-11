import { type CSSProperties, Suspense } from "react";

import { Section } from "@/components/layout/Section";
import { sectionHeadingProps } from "@/components/layout/section-contract";
import { Button } from "@/components/ui/Button";
import { DotMatrix } from "@/components/ui/DotMatrix";
import { site } from "@/content/site";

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
 * Dot sizes (Hero.module.css). The board's rows wrapper is a size container. The two
 * name rows share one `--dot-pitch`, sized so the widest row fills the wrapper and
 * capped at 1rem, and both are padded to the same number of characters. So "INTO" is
 * never drawn with bigger dots than "FEEVOL", at any width. The greeting's pitch is
 * half of it. The role area is two rows of
 * 16 characters, exactly as wide as the name rows; a role wraps at word breaks.
 *
 * Real text. The <h1> wraps the two name rows and holds the visually hidden name, so
 * a focus ring moved to the heading is visible around the name. The role row brings
 * its own visually hidden list of every role.
 *
 * Flicker. Every row uses DotMatrix's CSS-only `flicker`, about 0.9s in total, so
 * there is no JavaScript for it. Hero.module.css holds it while the intro plays.
 */

/** The greeting's dot pitch as a share of the name's. */
const GREETING_SCALE = 0.5;
/** The role area: two rows of 16 characters, as wide as the name rows. */
const ROLE_COLS = 16;
const ROLE_ROWS = 2;

export function Hero() {
  const { boardLines, primaryCta, secondaryCta } = site.hero;
  const nameCols = Math.max(...boardLines.map((line) => line.length));
  // N characters are (6N - 1) dots wide.
  const nameDots = nameCols * 6 - 1;
  const dots = {
    "--name-dots": nameDots,
    "--greeting-scale": GREETING_SCALE,
    "--role-dots": ROLE_COLS * 6 - 1,
  } as CSSProperties;

  return (
    <Section sectionKey="home" background={<TerminalBackdropPlaceholder />}>
      <div className="grid items-center gap-y-12 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <div
            className={`${styles.board} rounded-card bg-board p-4 shadow-hard sm:p-8 lg:py-10 lg:pr-[14%] lg:pl-10`}
            data-hero-board=""
          >
            <div className={`${styles.rows} flex flex-col gap-4 sm:gap-6`} style={dots}>
              <DotMatrix text={site.greeting} animate="flicker" className={styles.greeting} />
              <h1
                {...sectionHeadingProps("home")}
                className={`${styles.name} flex w-fit max-w-full flex-col`}
              >
                <span className="visually-hidden">{site.name}</span>
                {boardLines.map((line) => (
                  <DotMatrix
                    key={line}
                    text={line}
                    size="lg"
                    cols={nameCols}
                    animate="flicker"
                    label={null}
                  />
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

/**
 * PLACEHOLDER for the terminal backdrop (FI-016, Design): "a soft, bright terminal
 * illustration" behind the board and the portrait. Until the illustration exists this
 * is a flat sky wash. To drop it in, replace this component's body with the
 * illustration, filling the box (`h-full w-full`, cover); `Section` already places
 * it full-bleed behind the content and hides it from assistive tech.
 */
function TerminalBackdropPlaceholder() {
  return (
    <div
      className="h-full w-full bg-linear-to-b from-sky-top to-surface"
      data-placeholder="terminal-backdrop"
    />
  );
}
