# Feevol Into — Development spec

Dec 11, 2026 · @lani

## Overview

We are building Feevol Into's portfolio as a static Next.js site: an aviation-themed one-page site plus six case study pages, deployed to Vercel from GitHub. Positioning, copy and design decisions come from Doc. This spec turns them into build instructions.

**What ships in v1**

- A one-page site with six sections: Home, Work, How I build, How I design, About, What's next.
- Six case study pages at `/work/[slug]`: five projects plus the AWS Student Builder Group - UPMin community case study.
- An intro animation on every load of the home page, dawn and night themes, and the scroll runway.
- Photo slots with labelled placeholders, so the site can be built and deployed before every photo exists.

**Definition of done for v1**

- Every acceptance criterion in this spec passes QA.
- Lighthouse on mobile: Performance 90+, Accessibility 100, Best Practices 95+, SEO 100.
- Zero axe violations in both themes; the whole site works by keyboard and with reduced motion.
- Production deploys to Vercel through GitHub Actions, on the domain Feevol confirms, with a preview deploy for every pull request.
- All placeholders marked required in Photo placeholders are replaced.

## Tech stack and architecture

Every page is prerendered at build time and served from Vercel's edge. There is no database and no backend in v1: contact uses email and social links.

| Layer | Choice | Notes |
| --- | --- | --- |
| Framework | Next.js, latest stable, App Router | All routes static (SSG); `generateStaticParams` for case studies |
| Language | TypeScript, strict mode | No `any` without a comment explaining it |
| Styling | Tailwind CSS v4 | Theme values as CSS variables, switched by `data-theme` on `<html>` |
| Motion | Motion (formerly Framer Motion) | Intro, runway, board flicker; plain CSS for simple hovers |
| Content | MDX for case studies, typed TS for site data | Frontmatter validated with Zod at build; a bad file fails the build |
| Fonts | `next/font`, self-hosted | A geometric sans for headings and body, JetBrains Mono for data; the Design Engineer confirms the sans |
| Dot-matrix | Custom SVG renderer with a 5×7 glyph map | No font file; real text sits beside it for screen readers |
| Images | `next/image` with Vercel image optimization | AVIF/WebP, responsive sizes, blur placeholders |
| Social images | `next/og` | One Open Graph image per page, generated at build |
| Testing | Vitest, Testing Library, Playwright, axe-core, Lighthouse CI | See Testing and QA |
| Tooling | pnpm, Node LTS, ESLint, Prettier | Versions pinned in `package.json` and `.nvmrc` |
| Hosting | Vercel | Production plus a preview URL per pull request |
| CI/CD | GitHub Actions with the Vercel CLI | See CI/CD and deployment |

**Client JavaScript stays small.** Everything is a Server Component except five client islands: the intro, the theme toggle, the scroll runway, the role rotator and the board flicker. Each island loads only what it needs.

## Project structure

The repo is one Next.js app. Folders map to owners (see Team, workflow and ticket board), so three developers can work at once without editing the same files.

```
feevol-into/
├─ app/
│  ├─ layout.tsx              # fonts, pre-paint theme script, header, runway, footer, skip link
│  ├─ page.tsx                # one-page site: renders the six sections in order
│  ├─ work/[slug]/page.tsx    # case study pages (generateStaticParams)
│  ├─ not-found.tsx
│  ├─ sitemap.ts · robots.ts
│  └─ opengraph-image.tsx     # plus one per case study
├─ components/
│  ├─ ui/                     # Button, Badge, SectionHeader, Card, PhotoSlot, DotMatrix
│  ├─ theme/                  # ThemeProvider, ThemeToggle, theme-script
│  ├─ intro/                  # IntroSequence, Skyline, CabinWindow, PlaneExterior
│  ├─ runway/                 # ScrollRunway, RunwayPlane, RunwayMarker
│  ├─ sections/               # Hero, FlightLog, Engine, Blueprint, About, Horizon
│  ├─ case-study/             # FlightDataStrip, CaseSection, SystemsMap, Gallery, ProjectNav
│  └─ layout/                 # Header, MobileMenu, Footer
├─ content/
│  ├─ site.ts                 # name, roles, motto, stack, stats, recognition, links
│  ├─ projects/*.mdx          # one file per case study
│  └─ more-projects.ts        # Quack, DevMerge
├─ lib/                        # content loaders, Zod schemas, glyph map, theme resolver
├─ illustrations/              # SVG sources, owned by the Design Engineer
├─ public/images/              # photos, by placeholder ID (IMG-01.jpg…)
├─ scripts/                    # dotify-portrait.ts, check-photos.ts
├─ styles/globals.css          # Tailwind entry and design tokens
├─ tests/unit · tests/e2e
├─ .github/workflows/          # ci.yml, e2e.yml, lighthouse.yml, preview.yml, production.yml
└─ docs/                       # SPEC.md and POSITIONING.md, exported from these docs
```

## Design system

The Design Engineer owns the tokens and core components, and lands them first so every section is built from the same parts. The hex values below are starting points: the Design Engineer tunes them, checks contrast, and records the final values in `styles/globals.css`.

**Color tokens**

| Token | Dawn | Night | Used for |
| --- | --- | --- | --- |
| `--sky-top` | #F5F9FF | #0B1530 | Top of sky gradients |
| `--sky-bottom` | #9CCBFF | #1A2B57 | Bottom of sky gradients |
| `--surface` | #FFFFFF | #121C36 | Page and card backgrounds |
| `--surface-muted` | #E9EEF5 | #1C2847 | Secondary panels, placeholders |
| `--ink` | #0E1B33 | #EAF0FA | Body text |
| `--ink-muted` | #56657F | #9DAAC3 | Captions, labels |
| `--brand` | #1667E8 | #6EA8FF | Headlines, links |
| `--shadow` | #12305C | #050A17 | Long hard illustration shadows |
| `--accent` | #FFB000 | #FFB800 | The only warm color: board dots, active markers, focus rings |
| `--board-bg` | #0A0A0A | #0A0A0A | Departure board background |
| `--board-dot-off` | #262626 | #222222 | Unlit dots |

**Type, space and motion**

- **Type scale (fluid with `clamp`):** Display 64–88px, H1 44–56px, H2 32–40px, H3 22–26px, body 17–18px, mono 13–14px. Labels are mono, uppercase, letter-spaced 0.08em.
- **Spacing:** 4px base unit. Sections get 128px vertical padding on desktop and 80px on mobile. Content max width is 1200px, with a 72px left gutter on desktop for the runway.
- **Radius:** 8px for controls, 16px for cards, full pill for cabin windows.
- **Shadows:** illustrations use long hard shadows (no blur, cast at 135°). Cards use one soft shadow.
- **Motion tokens:** fast 150ms, base 300ms, slow 600ms. Standard easing `cubic-bezier(0.2, 0, 0, 1)`; takeoff easing `cubic-bezier(0.6, 0, 0.2, 1)`. Only `transform` and `opacity` animate.

**Core components**

- **DotMatrix:** props `text`, `size` (`sm` or `lg`), `color`, `animate` (`flicker`, `flip` or `none`). Renders an SVG grid of lit and unlit dots from a 5×7 glyph map covering A–Z, 0–9 and `! ' & , . - / ·`. The SVG is `aria-hidden`; the same text renders beside it as visually hidden real text.
- **RoleRotator:** a one-row DotMatrix that flips to the next role every 3000ms. It pauses on hover, on focus and while the tab is hidden. With reduced motion it shows "DEVELOPER & BUILDER" and stays still. Screen readers get the full role list once, with no live announcements.
- **DotPortrait:** the hero photo as fine white or grey dots. `scripts/dotify-portrait.ts` creates the dotted image at build time from IMG-01, so there is no runtime canvas. Until IMG-01 exists, it shows a PhotoSlot.
- **PhotoSlot:** a labelled placeholder for any photo (see Photo placeholders).
- **SectionHeader:** a mono aviation label with the plain label beside it, such as `FLIGHT LOG / Work`, then the H2.
- **Button:** primary (brand fill), secondary (outline) and ghost. Focus ring is 2px `--accent` with a 2px offset.
- **Badge:** pill for stack chips and project status (Live, In flight, Archived).
- **Card:** surface, 16px radius, soft shadow, lifts 2px on hover.

## Content model

All copy lives in `content/`. Components never hard-code copy, so Feevol can change words without touching layout. Anything not yet confirmed is written as `TODO(feevol): …`, and the Spec & QA lead collects these before launch.

**`content/site.ts`**

```ts
export const site = {
  name: "Feevol Into",
  logo: "FVLNT",
  greeting: "HI! I'M",
  roles: [
    "Developer",
    "Builder",
    "Software Engineer",
    "Tech Community Builder",
    "Community Lead, AWS Student Builder Group - UPMin",
  ],
  roleShortForms: { "Community Lead, AWS Student Builder Group - UPMin": "Community Lead, AWS SBG UPMin" },
  identityLine: "Developer & Builder · Design and Systems Thinker",
  bio: "I'm Feevol, a developer who builds products end to end. …", // from Positioning v2
  motto: "Think Beyond. Build Without Limits.",
  stack: ["AWS", "React", "Next.js", "Swift"],
  community: {
    group: "AWS Student Builder Group - UPMin",
    role: "Community Lead",
    stats: [
      { value: "900+", label: "members" },
      { value: "25+", label: "events run" },
      { value: "400", label: "attendees at AWS Student Community Day Mindanao" },
      { value: "1 year", label: "as lead" },
    ],
  },
  recognition: [
    "Nominee, Community Builder — Davao Startup Week",
    "Speaker — AWS Community Day Davao",
  ],
  links: { github: "https://github.com/feevolinto", linkedin: "TODO(feevol)", email: "TODO(feevol)" },
} as const;
```

**Case study frontmatter (`content/projects/<slug>.mdx`, validated with Zod)**

```yaml
slug: frizko
title: Frizko
order: 1                      # 1–5 show in the Flight Log; the community case study uses 0 and shows under About
section: flight-log           # or: about
mission: Agentic cold-storage discovery and matching for Philippine frozen seafood.
role: TODO(feevol)
duration: TODO(feevol)
stack: [Expo, React Native, TypeScript]
status: In flight             # Live | In flight | Archived
repo: https://github.com/feevolinto/frizko
demo: null
cover: IMG-02
gallery: [IMG-07, IMG-08, IMG-09]
```

The MDX body has exactly five sections, in order: `## Mission`, `## Blueprint`, `## Systems map`, `## Engine`, `## Landing`. The build fails if a section is missing.

**Case studies to create**

| Order | Slug | Shows in | Repo |
| --- | --- | --- | --- |
| 1 | `frizko` | Flight Log | [feevolinto/frizko](https://github.com/feevolinto/frizko) |
| 2 | `solarscope-ph` | Flight Log | [feevolinto/solarscope-ph](https://github.com/feevolinto/solarscope-ph) |
| 3 | `up-siyasat` | Flight Log | [feevolinto/UP-Siyasat](https://github.com/feevolinto/UP-Siyasat) |
| 4 | `awair` | Flight Log | TODO(feevol) |
| 5 | `provision` | Flight Log | TODO(feevol) |
| 0 | `aws-sbg-upmin` | About | None |

`content/more-projects.ts` lists Quack and DevMerge as one line each with a repo link.

## Global features

### Intro sequence (owner: Dev A)

The intro is a fixed overlay above the hero. The hero is server-rendered underneath it, so content and SEO never wait on the animation.

| Time | Beat | What happens |
| --- | --- | --- |
| 0.0–1.6s | City view | Animated skyline (current theme) fills the screen; the motto fades in over it |
| 1.6–3.0s | Zoom out | Camera scales from 3.2× to 1×; the skyline is revealed inside a pill-shaped cabin window, with the cabin wall around it |
| 3.0–4.6s | Takeoff | Camera pulls back to the plane's exterior and its row of windows; the plane lifts off and climbs out of frame |
| 4.6–5.0s | Arrival | Overlay fades out; the hero board starts its flicker |

- Plays on every full load of the home page (`/`), a refresh included (D-060). Nothing is stored: no `localStorage` flag is read or written. Client-side navigation back to `/` does not replay it, and it never plays on other pages.
- A **Skip intro** button sits top right and is the first focusable element. Esc also skips.
- With `prefers-reduced-motion: reduce`, the intro never plays.
- Without JavaScript, the intro never renders.

**Acceptance criteria**

- [ ] Every load of the home page, a reload included, plays the full intro in 5.0s or less.
- [ ] Skip button and Esc both end the intro within 200ms and move focus to the hero heading.
- [ ] The skyline matches the active theme.
- [ ] Lighthouse LCP is unaffected with the intro running (measured against the hero).

### Themes (owner: Design Engineer)

- Two themes, `dawn` and `night`, set as `data-theme` on `<html>`.
- An inline script in `<head>` sets the theme before first paint: the stored choice in `localStorage["fi:theme"]` wins; otherwise local time decides (06:00–17:59 is dawn, everything else night).
- The toggle in the header is a button with a sun or moon icon and the label "Switch to night" or "Switch to dawn".

**Acceptance criteria**

- [ ] No flash of the wrong theme on load, in either theme.
- [ ] The choice persists across reloads and case study pages.
- [ ] Every page passes contrast checks in both themes.

### Scroll runway (owner: Dev A)

- **Desktop (1024px and up):** a fixed vertical runway, 56px wide, in the left gutter. A flat white plane sits at the top at scroll 0 and moves down with scroll progress, with centre-line dashes passing under it.
- **Markers:** one per section, placed at that section's position on the page and recalculated on resize. The marker for the section crossing the viewport's middle lights up amber.
- **Navigation:** markers are buttons in `<nav aria-label="Sections">`. Each has a tooltip with its dual label, such as `FLIGHT LOG / Work`. Clicking scrolls to the section and moves focus to its heading.
- **Takeoff:** past 92% scroll, the plane rotates −12° and climbs out of view. Scrolling back up reverses it.
- **Mobile and tablet:** a 3px progress bar fixed to the top edge, with a small plane at the leading end. No markers.
- **Case study pages:** the runway uses that page's five sections.
- **Reduced motion:** the plane jumps between markers instead of gliding, and takeoff becomes a fade.

**Acceptance criteria**

- [ ] The plane's position matches scroll progress within 1% at any point.
- [ ] Every marker is reachable by Tab and works with Enter and Space.
- [ ] Animations use only `transform` and `opacity` and hold 60fps on a mid-range phone.

### Header, navigation and footer (owner: Dev C)

- **Header:** the FVLNT dot-matrix badge (links to the top), section links (Work, How I build, How I design, About, Contact), and the theme toggle. It hides on scroll down and returns on scroll up.
- **Mobile:** a menu button opens a full-screen sheet with the same links. Focus is trapped inside while it is open, and Esc closes it.
- **Skip link:** "Skip to content" is the first focusable element on every page, after the intro.
- **Footer:** the motto, GitHub, LinkedIn and email links, and "© 2026 Feevol Into".

## Section specs

Each section is a Server Component with no props, exported from `components/sections/`. Its root is a `<section>` with the anchor `id` and a `data-runway-label` attribute that the runway reads. `app/page.tsx` renders them in this order.

| # | Section | Anchor | Runway label | Owner |
| --- | --- | --- | --- | --- |
| 0 | Hero | `#home` | DEPARTURE / Home | Dev A |
| 1 | Flight Log | `#work` | FLIGHT LOG / Work | Dev B |
| 2 | Engine | `#engine` | ENGINE / How I build | Dev C |
| 3 | Blueprint | `#blueprint` | BLUEPRINT / How I design | Dev C |
| 4 | About | `#about` | FLIGHT DECK / About | Dev C |
| 5 | Horizon | `#horizon` | HORIZON / What's next | Dev C |

### 0. Hero (Dev A)

- **Layout:** desktop is two columns. The board takes 7 of 12 columns and the portrait 5, with the portrait overlapping the board's right edge by about 10%. Behind both is a soft, bright terminal illustration. On mobile the board stacks above the portrait.
- **Board:** "HI! I'M" as small DotMatrix, then "FEEVOL" and "INTO" as large DotMatrix, then the RoleRotator. The letters flicker into place on load (after the intro, if it plays).
- **Real text:** an `<h1>` reading "Feevol Into" (visually hidden), and the role list as visually hidden text.
- **Portrait:** DotPortrait from IMG-01, white or grey dots.
- **Buttons:** "View my work" (to `#work`) and "Get in touch" (to `#horizon`).

Acceptance criteria:

- [ ] Name and current role are readable within 1 second of the hero showing.
- [ ] Roles cycle in order every 3s and loop; long roles use their short form when they don't fit.
- [ ] The layout holds from 320px to 2560px wide with no horizontal scroll.

### 1. Flight Log (Dev B)

- **Header:** `FLIGHT LOG / Work`, with the intro line "From blueprint to airborne."
- **Grid:** five project cards, by `order`. Card 1 (Frizko) is featured at full width; cards 2–5 sit in a 2×2 grid on desktop and one column on mobile.
- **Card:** cover photo (16:10), title, one-line mission, up to 4 stack badges, status badge, and a "Read case study" link. The whole card is clickable, with one link element.
- **More projects:** a compact list under the grid with Quack and DevMerge, one line each, with repo links.

Acceptance criteria:

- [ ] Cards render from MDX frontmatter; adding a project file adds a card with no code change.
- [ ] Every card links to a working case study page.

### Case study pages: `/work/[slug]` (Dev B)

- **Top:** title, mission, the flight data strip in mono (`ROLE · DURATION · STACK · STATUS`), repo and demo buttons, and the cover photo.
- **Body:** the five MDX sections, Mission, Blueprint, Systems map, Engine and Landing, each with a SectionHeader.
- **Systems map:** a `<SystemsMap>` component in MDX takes nodes (id, label, kind: person, app, service or data, x, y) and edges (from, to, label) and draws a flat SVG diagram in the site's style. It has a text list fallback for screen readers. The Design Engineer reviews its look.
- **Gallery:** up to 3 images from `gallery`, with captions.
- **Bottom:** previous and next project links, and "Back to Flight Log".

Acceptance criteria:

- [ ] All six case study pages build and render, including the community one.
- [ ] Each page has its own title, description and Open Graph image.

### 2. Engine: How I build (Dev C)

- **Stack:** four instrument-style tiles for AWS, React, Next.js and Swift, each with a one-line "what I use it for" (`TODO(feevol)` copy).
- **How I ship:** a four-step strip, Blueprint → Build → Test → Ship, horizontal on desktop and vertical on mobile.
- **Practices:** three or four short practices (`TODO(feevol)` copy), for example "Typed end to end" or "Ship small, ship often".
- **Illustration:** a flat jet engine, cut away.

### 3. Blueprint: How I design (Dev C)

- **Principles:** three or four design principles (`TODO(feevol)` copy), for example "Every decision has a reason" or "Design the system, not just the screen".
- **Process:** Understand → Map → Sketch → Prototype → Refine.
- **Example:** one before-and-after pair from a project (IMG-26), with a caption.
- **Background:** a faint blueprint grid.

### 4. About: Flight Deck (Dev C)

- **Bio:** the short bio from `site.ts`, then one paragraph on how Feevol thinks in systems.
- **Community:** four stat tiles (900+ members, 25+ events run, 400 attendees at AWS Student Community Day Mindanao, 1 year as lead). Numbers count up once when they scroll into view; with reduced motion they show their final values. Two community photos (IMG-22, IMG-23) and a link to the community case study.
- **Recognition:** Nominee, Community Builder at Davao Startup Week; Speaker at AWS Community Day Davao.
- **Closing line:** "Built from Mindanao, for the world."

### 5. Horizon: What's next (Dev C)

- **Motto:** "Think Beyond. Build Without Limits." at display size over a horizon illustration. This is where the runway plane takes off.
- **Three contact paths** as cards, each a `mailto:` link with a pre-filled subject: Hire me ("Hiring: "), Build with me ("Collaboration: "), Invite me to speak ("Speaking invite: ").
- **Links:** GitHub, LinkedIn and email.

Acceptance criteria for sections 2–5:

- [ ] All copy comes from `content/`; no `TODO(feevol)` text renders in a production build.
- [ ] Each section works in both themes and at 320px wide.
- [ ] Count-up and other motion respect reduced motion.

## Photo placeholders

Every photo on the site goes through `<PhotoSlot id="IMG-01" ratio="4/5" label="Hero portrait" />`. If `public/images/IMG-01.*` exists, it renders the photo with `next/image`. If not, it renders a placeholder at the exact same size: a diagonal-stripe fill in `--surface-muted` with a mono label, such as `IMG-01 · Hero portrait · 4:5`. Layout never shifts when a photo arrives: drop the file in with the right ID and it appears.

`pnpm check:photos` lists every missing photo. In pull requests and previews it only warns. The production deploy fails if any photo marked required is missing.

Illustrations (skyline, cabin window, plane, runway, terminal, engine, blueprint grid, horizon) are not photos. The Design Engineer draws them as SVG.

| ID | Where it appears | What to supply | Ratio and minimum size | Required |
| --- | --- | --- | --- | --- |
| IMG-01 | Hero portrait (converted to dots at build) | Portrait, shoulders up, plain light background, even lighting | 4:5, 1600×2000 | Yes |
| IMG-02 | Frizko card and case study cover | Composite of key app screens | 16:10, 2400×1500 | Yes |
| IMG-03 | SolarScope PH cover | Results screen with map and score | 16:10, 2400×1500 | Yes |
| IMG-04 | UP Siyasat cover | Repository home and a research page | 16:10, 2400×1500 | Yes |
| IMG-05 | AwAir cover | Photo of the device, ideally installed outdoors | 16:10, 2400×1500 | Yes |
| IMG-06 | ProVision cover | Forecasting dashboard or supply network map | 16:10, 2400×1500 | Yes |
| IMG-07 to IMG-09 | Frizko gallery | Design screens, systems view, app in use | 16:10, 2000 wide | No |
| IMG-10 to IMG-12 | SolarScope PH gallery | Same pattern | 16:10, 2000 wide | No |
| IMG-13 to IMG-15 | UP Siyasat gallery | Same pattern | 16:10, 2000 wide | No |
| IMG-16 to IMG-18 | AwAir gallery | Device close-up, board or wiring, web app | 4:3, 2000 wide | No |
| IMG-19 to IMG-21 | ProVision gallery | Same pattern | 16:10, 2000 wide | No |
| IMG-22 | About, community | Crowd at AWS Student Community Day Mindanao | 3:2, 2400×1600 | Yes |
| IMG-23 | About, community | You speaking at AWS Community Day Davao | 3:2, 2400×1600 | Yes |
| IMG-24 | Community case study cover | AWS Student Builder Group - UPMin team photo | 16:10, 2400×1500 | Yes |
| IMG-25 | About, recognition | Davao Startup Week nomination (event photo or certificate) | 4:3, 1600×1200 | No |
| IMG-26 | Blueprint example | Before-and-after screens from one project | 16:10, 2000 wide | No |
| IMG-27 to IMG-29 | Community case study gallery | Events, workshops, organising team | 3:2, 2000 wide | No |

Optional galleries and IMG-25 and IMG-26 hide themselves in production when empty. Placeholders stay visible in previews so gaps are easy to spot.

## Quality budgets

CI checks these on every pull request. A budget that fails blocks the merge.

| Area | Budget |
| --- | --- |
| Largest Contentful Paint | Under 2.0s on mobile (Lighthouse, simulated 4G) |
| Cumulative Layout Shift | Under 0.05 |
| Interaction to Next Paint | Under 200ms |
| First-load JavaScript, home page | Under 120 KB gzipped |
| Home page weight before scrolling | Under 1 MB |
| Lighthouse, mobile | Performance 90+, Accessibility 100, Best Practices 95+, SEO 100 |
| Accessibility | WCAG 2.2 AA; zero axe violations in both themes |
| Browsers | Last two versions of Chrome, Safari (including iOS), Firefox and Edge |

**Accessibility rules**

- Text contrast is at least 4.5:1, and large text at least 3:1, in both themes.
- Every interactive element has a visible amber focus ring and works by keyboard.
- Dot-matrix and illustrated text always has a real-text equivalent.
- `prefers-reduced-motion` turns off the intro, smooth scrolling, flicker and count-ups.
- The site stays usable at 200% zoom and 320px width.

**SEO**

- Every page has its own title, meta description, canonical URL and Open Graph image.
- JSON-LD: `Person` on the home page (name, roles, sameAs links, memberOf the AWS Student Builder Group - UPMin) and `CreativeWork` on each case study.
- `sitemap.xml` and `robots.txt` are generated from the routes.

## Testing and QA

The Spec & QA lead owns the test plan and checks every ticket against its acceptance criteria before it closes. Each developer writes unit tests for their own components.

| Layer | Tool | What it covers |
| --- | --- | --- |
| Unit | Vitest, Testing Library | Glyph map coverage; RoleRotator timing, pausing and reduced motion; theme resolver (hour to theme); runway progress maths; Zod content schemas |
| End to end | Playwright (Chromium and WebKit, desktop and mobile viewports) | Intro plays on every home page load (reload included), and Skip works; theme persists; runway markers navigate; every case study renders; header and mobile menu |
| Accessibility | `@axe-core/playwright` | Every route, in both themes, with zero violations |
| Visual regression | Playwright screenshots | Each section in dawn and night, desktop and mobile, intro off; fails on a diff over 0.1% |
| Performance | Lighthouse CI | The budgets in Quality budgets, run against the pull request's preview URL |
| Links | lychee | No broken internal or external links |

**QA flow per ticket**

1. The developer opens a pull request that references the ticket and ticks the acceptance criteria they believe pass.
2. CI runs. The pull request stays in draft until it is green.
3. The Spec & QA lead checks the preview URL against each criterion, in both themes, at 375px and 1440px.
4. Pass: approve and move the ticket to Done after merge. Fail: request changes and file a `bug` issue with steps to reproduce if the problem is outside the ticket's scope.

**Release checklist (Spec & QA lead)**

- [ ] All tickets in the milestone are Done.
- [ ] `pnpm check:photos --strict` passes.
- [ ] No `TODO(feevol)` left in `content/`.
- [ ] Manual pass on a real iPhone (Safari) and Android phone (Chrome).
- [ ] Feevol has reviewed the preview and approved the release.

## CI/CD and deployment

GitHub Actions runs the whole pipeline and deploys to Vercel with the Vercel CLI. Vercel's own Git auto-deploys are turned off (`"git": { "deploymentEnabled": false }` in `vercel.json`), so every deploy goes through the same checks. The DevOps agent owns all of it.

**Branching and pull requests**

- `main` is protected: no direct pushes, CI must pass, and the Spec & QA lead must approve.
- Branches are named `feat/FI-<ticket>-<short-name>`, `fix/FI-<ticket>-…` or `chore/…`.
- Commits follow Conventional Commits. Pull requests are squash-merged and reference their ticket (`Closes #12`).
- `CODEOWNERS` maps each folder to its owner, so the right agent is asked to review.

**Workflows**

| Workflow | Runs on | What it does |
| --- | --- | --- |
| `ci.yml` | Every pull request and push | pnpm install with cache, lint, typecheck, unit tests, `next build`, `check:photos` (warn only) |
| `preview.yml` | Every pull request, after CI passes | `vercel pull` → `vercel build` → `vercel deploy --prebuilt`, then comments the preview URL on the pull request |
| `e2e.yml` | After the preview deploys | Playwright, axe and visual regression against the preview URL |
| `lighthouse.yml` | After the preview deploys | Lighthouse CI with the budgets above |
| `production.yml` | Push to `main` | Waits for approval on the `production` GitHub Environment (required reviewer: Feevol), then `check:photos --strict`, `vercel build --prod`, `vercel deploy --prebuilt --prod`, and a smoke test of every route |

**Secrets and settings**

- GitHub secrets: `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`. Nothing secret is committed.
- Dependabot opens weekly updates for npm and GitHub Actions.
- Security headers set in `next.config.ts`: Content-Security-Policy, Strict-Transport-Security, X-Content-Type-Options, Referrer-Policy and Permissions-Policy.

**Domain**

The Spec & QA lead asks Feevol which domain to use before milestone M4. The DevOps agent then adds it to the Vercel project and gives Feevol the DNS records to set. Until then, production runs on the default `*.vercel.app` URL.

## Team, workflow and ticket board

Six Claude Code agents build the site. Each owns a set of folders and only edits files outside them through a ticket or a message to that folder's owner.

| Agent | Responsibilities | Owns |
| --- | --- | --- |
| Spec & QA lead | Turns this spec into tickets, runs the board, answers spec questions, reviews every pull request against its acceptance criteria, runs QA and the release checklist, and is the only agent that asks Feevol questions | `docs/`, `tests/e2e/`, the GitHub Project board |
| DevOps | Repo setup, CI/CD workflows, Vercel project and environments, branch protection, CODEOWNERS, Dependabot, domain setup | `.github/`, `vercel.json`, `next.config.ts`, root config files |
| Design Engineer | Tokens, fonts, themes, core UI components, DotMatrix, PhotoSlot, all SVG illustrations, motion tokens, visual review of every section | `styles/`, `components/ui/`, `components/theme/`, `illustrations/`, `scripts/dotify-portrait.ts` |
| Dev A: motion | Hero, RoleRotator, DotPortrait, intro sequence, scroll runway | `components/sections/Hero*`, `components/intro/`, `components/runway/` |
| Dev B: work | Content layer and MDX pipeline, Flight Log, case study template and pages, SystemsMap, project content | `content/projects/`, `content/more-projects.ts`, `lib/content*`, `components/case-study/`, `components/sections/FlightLog*`, `app/work/` |
| Dev C: story | Page shell, header and footer, Engine, Blueprint, About, Horizon, SEO | `app/page.tsx`, `app/layout.tsx`, `components/layout/`, `components/sections/{Engine,Blueprint,About,Horizon}*`, `app/sitemap.ts`, `app/robots.ts` |

`content/site.ts` is shared: Dev B creates it, and anyone can edit it in a small pull request that Dev B reviews.

**Ticket board**

- Tickets are GitHub Issues on one GitHub Project board with the columns Backlog → Ready → In progress → In review → QA → Done.
- Labels: `owner:qa`, `owner:devops`, `owner:design`, `owner:dev-a`, `owner:dev-b`, `owner:dev-c`; `type:feature`, `type:bug`, `type:chore`, `type:content`; `M0` to `M4`; `blocked`; `needs-feevol`.
- Each ticket has: ID (`FI-###`), title, owner, dependencies, description, acceptance criteria as a checklist, and a link to the spec section.
- A ticket moves to Ready only when everything it depends on is Done.

**Working rules**

- One ticket, one branch, one pull request.
- Each agent works in its own git worktree, so parallel work never collides on disk.
- Contracts between owners: sections take no props, read copy from `content/`, and expose `id` and `data-runway-label` on their root. Components from `components/ui/` are used as-is; a change request goes to the Design Engineer as a ticket.
- Questions about the spec go to the Spec & QA lead. Questions only Feevol can answer get the `needs-feevol` label, and the Spec & QA lead batches them into one message.

## Milestones and tickets

The work runs in five milestones. Each one ends at a gate the Spec & QA lead checks before the next starts. The three developers run in parallel in M2.

1. **M0, Setup.** Gate: the empty app deploys a preview from a pull request, and every ticket exists on the board.
2. **M1, Foundations.** Gate: tokens, themes, core components and illustration set 1 are merged; the page shell renders all six section stubs.
3. **M2, Sections.** Gate: every section and case study page meets its acceptance criteria on a preview, with placeholders.
4. **M3, Integration and polish.** Gate: all budgets pass in CI; QA finds no open `bug` tickets above low priority.
5. **M4, Launch.** Gate: real photos and copy are in, the domain is live, and Feevol approves the production deploy.

| ID | Ticket | Owner | Depends on | Milestone |
| --- | --- | --- | --- | --- |
| FI-001 | Scaffold Next.js app: pnpm, strict TypeScript, Tailwind v4, ESLint, Prettier, `.nvmrc` | DevOps | — | M0 |
| FI-002 | `ci.yml`: lint, typecheck, unit tests, build | DevOps | FI-001 | M0 |
| FI-003 | Branch protection, PR template, CODEOWNERS, labels, Project board | DevOps | FI-001 | M0 |
| FI-004 | Vercel project, turn off Git auto-deploys, secrets, `preview.yml` | DevOps | FI-002 | M0 |
| FI-005 | Add spec and positioning to `docs/`, create every ticket as an issue | Spec & QA | FI-003 | M0 |
| FI-006 | Ask Feevol for the domain, LinkedIn URL, contact email and AwAir/ProVision links | Spec & QA | — | M0 |
| FI-010 | Design tokens, both themes, fonts, type scale | Design Eng | FI-001 | M1 |
| FI-011 | ThemeProvider, pre-paint theme script, ThemeToggle | Design Eng | FI-010 | M1 |
| FI-012 | DotMatrix component and 5×7 glyph map | Design Eng | FI-010 | M1 |
| FI-013 | PhotoSlot, `check:photos` script | Design Eng | FI-010 | M1 |
| FI-014 | Button, Badge, SectionHeader, Card | Design Eng | FI-010 | M1 |
| FI-015 | Illustrations set 1: skyline (dawn and night), cabin window, plane exterior, runway plane | Design Eng | FI-010 | M1 |
| FI-016 | Illustrations set 2: terminal backdrop, jet engine, blueprint grid, horizon | Design Eng | FI-010 | M1 |
| FI-017 | Content layer: `site.ts`, Zod schemas, MDX pipeline, project loader | Dev B | FI-001 | M1 |
| FI-018 | Page shell: section stubs with anchors and runway labels, skip link | Dev C | FI-001 | M1 |
| FI-020 | Hero layout, board and buttons | Dev A | FI-012, FI-014, FI-018 | M2 |
| FI-021 | RoleRotator | Dev A | FI-012 | M2 |
| FI-022 | DotPortrait and `dotify-portrait` script | Dev A | FI-013 | M2 |
| FI-023 | Intro sequence | Dev A | FI-011, FI-015 | M2 |
| FI-024 | Scroll runway, desktop | Dev A | FI-015, FI-018 | M2 |
| FI-025 | Runway mobile bar and case study mode | Dev A | FI-024 | M2 |
| FI-030 | Flight Log section and project cards | Dev B | FI-014, FI-017 | M2 |
| FI-031 | Case study page template and flight data strip | Dev B | FI-017 | M2 |
| FI-032 | SystemsMap component | Dev B | FI-014 | M2 |
| FI-033 | Case study content: Frizko, SolarScope PH, UP Siyasat (drafted from the repos) | Dev B | FI-031 | M2 |
| FI-034 | Case study content: AwAir, ProVision, AWS SBG UPMin | Dev B | FI-031, FI-006 | M2 |
| FI-035 | More projects list | Dev B | FI-030 | M2 |
| FI-040 | Header, mobile menu, footer | Dev C | FI-014 | M2 |
| FI-041 | Engine section | Dev C | FI-014, FI-016 | M2 |
| FI-042 | Blueprint section | Dev C | FI-014, FI-016 | M2 |
| FI-043 | About section with stats and recognition | Dev C | FI-014 | M2 |
| FI-044 | Horizon section and contact paths | Dev C | FI-014, FI-016 | M2 |
| FI-045 | SEO: metadata, Open Graph images, JSON-LD, sitemap, robots | Dev C | FI-017 | M2 |
| FI-050 | Night theme pass on every section | Design Eng | M2 done | M3 |
| FI-051 | Motion polish and reduced-motion audit | Dev A | M2 done | M3 |
| FI-052 | E2E, axe and visual regression suites; `e2e.yml` | Spec & QA (DevOps wires the workflow) | M2 done | M3 |
| FI-053 | `lighthouse.yml` and fixes until budgets pass | DevOps, with section owners | M2 done | M3 |
| FI-054 | Cross-device QA pass, bug triage | Spec & QA | FI-052 | M3 |
| FI-060 | Real photos and final copy in; `check:photos --strict` passes | Spec & QA with Dev B | Feevol's photos | M4 |
| FI-061 | `production.yml`, production environment approval, custom domain | DevOps | FI-006 | M4 |
| FI-062 | Release checklist and v1.0.0 | Spec & QA | FI-060, FI-061 | M4 |

**Needs Feevol (collected in FI-006 and FI-060)**

- [ ] Domain name
- [ ] LinkedIn URL and contact email
- [ ] AwAir and ProVision repo or demo links
- [ ] Role, duration and outcome numbers for each case study
- [ ] Engine practices, Blueprint principles and stack one-liners (drafts will be provided)
- [ ] Photos marked required in Photo placeholders
