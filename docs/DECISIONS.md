# Decisions

Rulings on points where the spec is silent, unclear, or cannot be followed as written. `docs/SPEC.md` stays the source of truth; this file records how it is read. The Spec & QA lead maintains it. Tickets cite entries as `D-nnn`.

Each entry: the question, the ruling, and who made it.

## Team lead rulings (2026-12-11)

### D-001: Approvals are pull request comments

All agents share one GitHub account, and GitHub does not let an account approve its own pull request. Approvals are therefore pull request comments, as written in `CLAUDE.md`: `Design review: APPROVE` and `QA review — Result: APPROVE` (or `CHANGES REQUESTED`). Branch protection on `main` requires CI to pass and zero GitHub approvals. The spec's "the Spec & QA lead must approve" is met by the comment; the lead merges only after it and green CI.

### D-002: The repo is private for now

> Superseded by D-022 (2026-12-11): Feevol made the repo public.

The repo was created private as the safe default. Making it public is Feevol's call. It matters because, on a free GitHub plan, branch protection and required reviewers on environments are only available for public repos (affects FI-003 and FI-061).

### D-003: QA on a local production build until previews exist

Until the Vercel secrets exist, the Spec & QA lead reviews each pull request on a local production build (`pnpm build && pnpm start -p 3100`) instead of a preview URL, in both themes at 375px and 1440px. The M0 gate item "the empty app deploys a preview from a pull request" stays open, labelled `needs-feevol` (FI-004), and does not block M1 work.

### D-004: Labels and the Project board were created by Spec & QA

The spec puts labels and the Project board in FI-003 (DevOps) and makes FI-005 depend on it. To remove that dependency, the Spec & QA lead created both under FI-005. FI-003 keeps branch protection, the pull request template and CODEOWNERS (plus Dependabot, see D-021).

## Spec & QA rulings (2026-12-11, while writing the tickets)

### D-005: The ticket table's dependencies decide Ready; "Also uses" does not

Several tickets use parts that the table does not list as dependencies (for example FI-031 uses PhotoSlot and SectionHeader, FI-040 uses ThemeToggle and DotMatrix, FI-020 uses the terminal backdrop, FI-002 runs `check:photos`). The table is left as written: only its "Depends on" column decides when a ticket is Ready. Each issue lists the extra parts under "Also uses". If one is not merged when the ticket is built, the owner builds against the agreed props, says so in the pull request, and the integration is checked when the later piece lands (at the latest at the milestone gate). The lead may sequence around this.

### D-006: What "M2 done" and "Feevol's photos" mean as dependencies

"M2 done" (FI-050 to FI-053) means every M2 ticket, FI-020 to FI-045, is Done and the Spec & QA lead has passed the M2 gate. "Feevol's photos" (FI-060) is an external dependency: the ticket stays in Backlog with `needs-feevol` until the photos arrive.

### D-007: When FI-006 is Done

FI-006 is Done when Feevol has answered the five early items: domain, LinkedIn URL, contact email, AwAir link, ProVision link. Sending the message is not enough, because FI-034 and FI-061 depend on the answers. The later items (case study role, duration and outcomes; copy approval; photos) are tracked in FI-060.

### D-008: `TODO(feevol)` never reaches the page

> Amended by D-030: `lib/content/todo.ts` is the one mechanism, and a `TODO(feevol)` string may be the value itself.

The spec says both "anything not yet confirmed is written as `TODO(feevol): …`" and "no `TODO(feevol)` text renders in a production build". Ruling:

- A value that is still `TODO(feevol)` is treated as missing. The link, button or field that would show it is not rendered (LinkedIn and email links, repo and demo buttons, role and duration in the flight data strip, `sameAs` entries).
- Draft copy awaiting approval (Engine practices, Blueprint principles, stack one-liners) is real draft text in `content/`, marked as unapproved with a code comment or flag that starts with `TODO(feevol)` so it is still found by a search. The draft renders; the marker does not.
- QA checks this on every section ticket by searching the built HTML for `TODO(feevol)`.
- Features that need a missing value (the `mailto:` contact cards) are accepted in M2 with a unit test that uses a fixture value; the real value is verified in FI-060.

### D-009: "Production" for photo placeholders means the production deployment

> Amended by D-030: one switch decides for both unconfirmed copy and optional photo placeholders, and a plain local production build hides them.

Optional photo slots hide "in production" and stay visible "in previews". This is decided by the deployment environment (`VERCEL_ENV === "production"`, or one explicit environment variable that `production.yml` sets), not by `NODE_ENV`. A local `pnpm build && pnpm start` and every preview show placeholders, so gaps stay easy to spot during QA.

### D-010: Header links

The header lists "Contact" but there is no contact section. "Contact" links to `#horizon`, the same target as the hero's "Get in touch". The header uses the plain labels exactly as the spec lists them (Work, How I build, How I design, About, Contact). The paired aviation labels that Positioning asks for appear on SectionHeaders and runway tooltips.

### D-011: Skip link and Skip intro both claim "first focusable"

While the intro overlay is showing, its **Skip intro** button is the first focusable element. At every other time, and on every page where the intro does not show, "Skip to content" is first. This is what the spec's "after the intro" means.

### D-012: Where Positioning and the spec differ, the spec's version is built

- Reduced motion: Positioning allows "a short crossfade or straight to the hero"; the spec says the intro never plays. The intro never plays.
- Long roles: Positioning allows a ticker or a short form; the spec says short form. Short form, from `site.roleShortForms`.

### D-013: The `site.ts` sample in the spec is not the full list of fields

Components may not hard-code copy, but the sample omits strings the spec uses elsewhere ("From blueprint to airborne.", "Built from Mindanao, for the world.", button and contact card labels, the theme toggle labels, the RoleRotator's reduced-motion text "DEVELOPER & BUILDER", footer text). Dev B adds fields for these in FI-017 or the section owner adds them in a small `site.ts` pull request. Field names are the author's choice; the fields and values shown in the spec stay as written.

### D-014: Client JavaScript beyond the five islands

The spec names five client islands (intro, theme toggle, scroll runway, role rotator, board flicker) but also specifies behaviour that needs client code: the header hiding on scroll, the mobile menu's focus trap, and the stat count-up. These are allowed as small client components of their own. The limit that counts is the budget: home page first-load JavaScript under 120 KB gzipped. Everything else stays a Server Component.

### D-015: The amber focus ring must reach 3:1

> Resolved by D-028: the two-tone ring is accepted.

The spec asks for a visible amber focus ring and WCAG 2.2 AA. The starting dawn accent `#FFB000` on a white surface is about 1.9:1, below the 3:1 that AA asks of focus indicators. The ring stays amber, since the spec is explicit, but it must reach 3:1 against the surface next to it in both themes. How is the Design Engineer's call in FI-010 (a deeper amber for the ring on light surfaces, or a second contrasting edge), recorded in `styles/globals.css`.

### D-016: Who delivers case study metadata

"Each page has its own title, description and Open Graph image" is a case study criterion (Dev B) and also the SEO ticket (Dev C). FI-031 delivers each page's title and description. FI-045 delivers Open Graph images, canonical URLs, JSON-LD, the sitemap and robots, and is where the full criterion is signed off. FI-045 may edit files under `app/work/` for SEO only, and Dev B reviews that part.

### D-017: Homes for files the ownership table does not place

- RoleRotator and DotPortrait are listed under core components but belong to Dev A's tickets: they live in Dev A's `components/sections/Hero*` path, not in `components/ui/`.
- `scripts/dotify-portrait.ts` is in the Design Engineer's folder list but is built in Dev A's FI-022: Dev A writes it and the Design Engineer reviews it.
- `scripts/check-photos.ts`, the glyph map and the theme resolver in `lib/` belong to the Design Engineer (FI-011 to FI-013).
- `tests/unit/` is shared: each agent adds tests for their own code and edits only those.

### D-018: Case study navigation and the runway

- Previous and next links run through the five Flight Log projects in `order` and wrap around (Frizko's previous is ProVision), so every project page has both.
- The community case study (order 0, shown under About) has no previous or next link, and its back link goes to the About section, where it is listed. Link labels come from `content/`.
- The five case study sections expose `id` and `data-runway-label`, the same contract as home page sections, so the runway's case study mode needs no special case.

### D-019: Budgets and end-to-end checks before their workflows exist

The spec says CI checks the budgets on every pull request, but `lighthouse.yml` and `e2e.yml` arrive in M3. Until then the Spec & QA lead checks the budgets a ticket names by hand on the local production build (Lighthouse mobile, axe in both themes). They become merge-blocking when FI-052 and FI-053 land. While there is no preview URL, both workflows run against a production build started inside the workflow (D-003).

### D-020: `bug` means `type:bug`

The spec's QA flow says "file a `bug` issue". The label set has `type:bug`; that is the one used, together with an owner label.

### D-021: Spec items that had no ticket

| Item in the spec | Placed in |
| --- | --- |
| Dependabot, weekly, npm and GitHub Actions | FI-003 |
| Security headers in `next.config.ts` (CSP, HSTS, X-Content-Type-Options, Referrer-Policy, Permissions-Policy) | Delivered with the scaffold in FI-001. FI-053 re-checks them on the finished site: all five still served, and the CSP blocks nothing the site needs, including the inline theme script |
| `app/not-found.tsx` | FI-018 |
| lychee link check | FI-052 |
| Smoke test of every route after the production deploy | FI-061 |
| `content/more-projects.ts` | Created with the content layer in FI-017 (accepted in the FI-017 review); FI-035 renders it and fills in the descriptions |

## Feevol's answers (2026-12-11, relayed by the team lead)

### D-022: First answers to FI-006

| Question | Answer | What follows |
| --- | --- | --- |
| Domain | `fvlnt.tech` | Another of Feevol's projects already uses this domain. In FI-061 DevOps checks the existing DNS records before proposing any change and never replaces a record that project needs. Canonical URLs, the sitemap and Open Graph use this domain from FI-045 on. |
| LinkedIn | `https://www.linkedin.com/in/feevolinto` | In `site.links.linkedin`; used by the footer, Horizon and JSON-LD `sameAs`. |
| AwAir and ProVision links | There are none | `repo: null` and `demo: null` in both files. No button renders. This is an answer, not a `TODO(feevol)`. |
| Role on the five project case studies | "Project Manager, Developer, Designer" | The `role` of frizko, solarscope-ph, up-siyasat, awair and provision. `aws-sbg-upmin` keeps "Community Lead" (the lead told Feevol). |
| Repo visibility | Public | Supersedes D-002. Branch protection and required reviewers on the `production` environment are available. Because the repo is public, CI must not be moved to a self-hosted runner (`CI_RUNNER`) while pull requests from forks can trigger it. |

Still open, so FI-006 is not Done (D-007): the contact email. Open for later tickets: duration and outcome numbers for each case study, copy approvals, photos, and the Vercel project, token and three secrets, plus Feevol's choice on Vercel preview authentication.

## Spec & QA rulings (2026-12-11, first review round: pull requests #43 to #48)

### D-023: CI runs on pull requests and on pushes to `main`

The spec says `ci.yml` runs on "every pull request and push". It runs on every pull request (each push to its branch) and on every push to `main`, not on pushes to other branches. Accepted: every commit that can reach `main` is checked, and running each pull request commit twice adds nothing. `format:check` is an accepted extra step.

### D-024: FI-001 deviations, accepted

- **CSP with `'unsafe-inline'` in `script-src` and `style-src`.** All routes must stay static, a nonce needs per-request rendering, and the App Router's own inline scripts change per build, so hashes cannot be listed. Scripts still load from this origin only, with no `eval` in production. The pre-paint theme script is a plain inline script; nobody adds a hash or nonce for it. FI-053 re-checks this against Lighthouse Best Practices.
- **TypeScript 6.0.3, ESLint 9, jsdom 29.** "Latest stable" is read as the latest version the rest of the toolchain accepts. Each hold-back and its reason is listed in `.github/dependabot.yml` and lifted when the reason goes away.
- **HSTS without `includeSubDomains` or `preload`.** Required, not just accepted: `fvlnt.tech` hosts another project (D-022), and `includeSubDomains` would bind its subdomains. Revisit only in FI-061, with Feevol.

### D-025: One source for section ids and labels: `site.sections`

`content/site.ts` holds the six sections (`site.sections`: `id`, `aviation`, `plain`, `runwayLabel`) and is the only source. `content/sections.ts` from FI-018 is retired.

- Section keys are the anchor ids: `home`, `work`, `engine`, `blueprint`, `about`, `horizon`.
- Header links are derived from the sections, not typed again. `site.nav` lists which sections appear and in what order; a section may carry an optional `navLabel` that the header shows instead of `plain`. Horizon gets `navLabel: "Contact"` (D-010). The `href` is built from the `id`.
- The shell's own strings (skip link, not-found page, site name and description) live in `site.ts` (`site.a11y.skipToContent` already exists; a `notFound` block is added).
- Helpers that are code, not copy (`sectionHeadingId`, `dualLabel`, `MAIN_ID`), live with the `Section` component in `components/layout/`.

### D-026: One container and spacing mechanism: the Design Engineer's utilities

`section-y` and `page-container` in `styles/globals.css` are the only place the section padding, the content width and the gutters are defined. Dev C's `Section` and `Container` components stay as the structural wrappers every section uses (they carry the `id`, `data-runway-label` and heading contract), but they apply those two utilities and hold no literal spacing values. Nobody else writes `max-w-[1200px]`, `pl-[72px]`, `py-20 lg:py-32` or their equivalents.

### D-027: Gallery captions

The spec asks for gallery captions but the frontmatter sample has only ids. A `gallery` entry is either a photo id (`IMG-07`, as in the spec) or an object `{ id: IMG-07, caption: "…" }`. A caption may be a `TODO(feevol)` note. An image without a confirmed caption renders without one in production. Still at most three entries. Dev B adds this to the schema before FI-031.

### D-028: Two-tone focus ring

Accepted, and it settles D-015: a 2px `--accent` outline at a 2px offset, with the gap filled by `--focus-backing`. The ring is still amber and 2px at 2px offset as the spec says; the dark backing carries the 3:1 contrast on light surfaces. Rule for component authors: the backing is a `box-shadow`, so a component that sets its own `box-shadow` (Card) must keep the backing in its focus state, or use the `focus-ring` utility.

### D-029: Dawn color limits

- Dawn `--brand` is `#1560DB` (spec start `#1667E8`), so it reaches 4.5:1 on `--surface-muted`. Accepted; the spec calls its values starting points.
- On the blue lower part of a dawn sky gradient (`--sky-bottom`), text under 24px (or under 18.66px bold) uses `--ink`. `--brand` and `--ink-muted` are for large text there. QA checks this on every section that puts text over a sky gradient (Hero, Horizon).
- `--accent` is never text or an icon on a light surface.

### D-030: One switch for showing gaps

Amends D-008 and D-009. `lib/content/todo.ts` is the single mechanism.

- A value Feevol has not confirmed is a string starting `TODO(feevol): `. Components pass copy through `copy()` or `copyList()`; a URL or email that is still a TODO is never used, in any build.
- `showTodos()` decides whether gaps are visible: `NEXT_PUBLIC_SHOW_TODOS=1` or a preview deploy shows them; `next dev` and unit tests show them; any other production build hides them.
- PhotoSlot (FI-013) uses the same switch for optional slots: an empty optional slot shows its placeholder when `showTodos()` is true and hides otherwise. Required slots always show their placeholder.
- `preview.yml` sets `NEXT_PUBLIC_SHOW_TODOS=1` for the preview build explicitly, since a `vercel build` in GitHub Actions is not guaranteed to define `NEXT_PUBLIC_VERCEL_ENV`.
- QA reviews every section twice: a `NEXT_PUBLIC_SHOW_TODOS=1` build to see the gaps, and a plain production build to confirm no `TODO(feevol)` text is in the HTML.

### D-031: `<main>` belongs to the layout

`app/layout.tsx` renders the one `<main id="main">`. Pages and templates never render their own `<main>`.

## Second review round (2026-12-11)

### D-032: FI-006 is Done; the contact email

Feevol confirmed the contact email: `intofeevol@gmail.com` (`site.links.email`). It is public on the site: the footer, the Horizon links and the three `mailto:` contact cards. With the domain, LinkedIn URL and the AwAir and ProVision answers (D-022), all five early items are in, so FI-006 is Done (D-007). What is still needed from Feevol is tracked in FI-060 (duration and outcome numbers, copy approvals, photos) and FI-004 (Vercel project, token, three secrets, preview authentication choice).

### D-033: How draft copy is written, shown and approved

Amends D-008 and D-030. There are two kinds of unconfirmed copy, and both start with `TODO(feevol)` so one search finds everything:

| Kind | Written as | Preview, dev, `NEXT_PUBLIC_SHOW_TODOS=1` | Production |
| --- | --- | --- | --- |
| A gap: nobody has written it yet | `TODO(feevol): what is missing` | The note renders, so the gap is visible | Hidden |
| A draft: written by an agent, waiting for Feevol | `TODO(feevol) draft: the draft text itself` | The draft text renders without the prefix | Hidden |

- `copy()` and `copyList()` in `lib/content/todo.ts` strip the `TODO(feevol) draft: ` prefix when gaps are shown and return `null` in production, as they already do for gaps. An `isDraft()` helper lets a component mark the element (`data-todo="draft"`); components add no visible "draft" text of their own.
- This applies to the Engine stack one-liners and practices, the Blueprint principles, the About systems paragraph, the More projects descriptions and any other copy an agent drafts. Case study bodies drafted from the repos are facts read from the repos, not drafts in this sense; only the unverifiable parts are `TODO(feevol)` gaps.
- Approval: the Spec & QA lead sends Feevol the drafts as one numbered list, taken from `content/`. For each line Feevol approves, the owner deletes the prefix; for each line Feevol rewrites, the owner replaces the text and deletes the prefix. Nothing else changes, so the approval pull request is small and easy to check against Feevol's reply.
- The release check "No `TODO(feevol)` left in `content/`" (FI-060, FI-062) covers drafts too: an unapproved draft cannot ship.
- Dev B adds the draft form to `lib/content/todo.ts` with tests in a small pull request before FI-041 and FI-042 start.

### D-034: "Back to About"

The community case study's back link reads "Back to About" (`site.caseStudy.backToAbout`), by analogy with the spec's "Back to Flight Log". Accepted as interface wording that follows from D-018; it states nothing about Feevol.

## Third review round (2026-12-11)

### D-035: `translate`, `scale` and `rotate` count as `transform`

The spec says only `transform` and `opacity` animate. Tailwind v4 writes transforms with the individual CSS properties `translate`, `scale` and `rotate`. They are the same thing to the browser's compositor and count as `transform` for this rule. Anything else (size, position, color, shadow, layout) still may not animate.

### D-036: Milestone gates override dependency readiness for M3 and M4 (team lead)

A ticket in M3 or M4 stays in Backlog until the previous milestone's gate has passed, even when everything in its "Depends on" column is Done. FI-061 therefore stays in Backlog until the M3 gate, although FI-006 is Done. M2 tickets are the exception the orchestration brief already makes: they may start as soon as their dependencies merge.

### D-037: A clickable card must show its focus ring when it clips its content

Found in the FI-014 review: a Card with `overflow-hidden` (needed for a flush cover photo) clipped the whole-card focus ring. Any component that draws a focus ring for a child on a pseudo-element or wrapper must keep the two-tone ring (D-028) visible when the component clips overflow. QA checks keyboard focus on every clickable card with its cover in place.

## Fourth review round (2026-12-11)

### D-038: No ThemeProvider

The spec lists a `ThemeProvider` in `components/theme/`. FI-011 ships without one: `data-theme` on `<html>` is the single source, the pre-paint script writes it, CSS reads it, and the `useTheme()` hook follows it. Accepted. It meets every Themes criterion with less client JavaScript. A later ticket that needs a context can wrap the same hook.

### D-039: The unconfirmed-copy rule inside case study files

Extends D-033. Accepted as part of the one mechanism in `lib/content/`:

- In a case study body the rule applies block by block (paragraph, heading, list item, table row, component). A block that contains `TODO(feevol)` is left out in production and marked `data-todo` where gaps show; a section left with no blocks is skipped with its heading.
- Authors put the marker at the start of the block it applies to and keep unverified facts in their own paragraph, so confirmed text is not hidden with them. A heading above hidden blocks stays, so mark the heading too when the whole part is unconfirmed.
- A frontmatter value Feevol has not confirmed may be a `TODO(feevol)` note: `repo`, `demo`, `role`, `duration`, `status`, a gallery caption. Whoever renders `status` checks `isProjectStatus()` first.

### D-040: QA reviews on the preview URL; M0 gate passed

Supersedes D-003. FI-004 is Done: every pull request gets a Vercel preview and a bot comment with its URL. The Spec & QA lead reviews on that preview, sending `x-vercel-skip-toolbar: 1` when measuring. A local production build is used only for what a preview cannot show: a plain production build (no `TODO(feevol)`, optional slots hidden, canonical URLs), and components that no page renders yet (on a scratch page that is never committed).

M0 gate: **passed** on 2026-12-11. FI-001 to FI-006 are Done, a preview deploys from a pull request, and all 41 tickets are on the board.

### D-041: Lighthouse SEO and previews

Vercel adds `X-Robots-Tag: noindex` to every preview, so Lighthouse's "page is blocked from indexing" audit cannot pass there. Previews emit no canonical URL and no page-level `noindex`. The SEO 100 budget is checked on a production build (locally until FI-061, then on production); `lighthouse.yml` (FI-053) skips that one audit when it runs against a preview. On a preview, `og:url`, `og:image` and the sitemap may point at the production address, because the preview's own address is not known during the build.

### D-042: SEO copy and Open Graph details

- The home page's meta description is `site.bio`, the short bio Positioning names for social previews. Search engines truncate it; no shorter copy is invented.
- Case study Open Graph images may ship without alt text. Follow-up for Dev C: set it through `openGraph.images` in the case study metadata.
- The Open Graph image may use the typeface bundled with `next/og`. Committing a Figtree file for it is the Design Engineer's call.

### D-043: Spec items found without a ticket (addition to D-021)

| Item | Placed in |
| --- | --- |
| Site icon (`app/icon.svg`). `/favicon.ico` returns 404, which logs a console error on every page and costs Lighthouse Best Practices | Design Engineer draws an original mark; the team lead assigns the ticket |
| `images.formats` with AVIF and WebP in `next.config.ts` | DevOps, small follow-up |

## Fifth review round (2026-12-11)

### D-044: The systems map shows as text on narrow screens

> Amended by D-056: the switch is at a 920px container, not 672px.

The spec asks for a flat SVG diagram with a text list fallback for screen readers, and for every page to work at 320px. A three-column diagram scaled to a phone would put its text at about 5px. FI-032 therefore shows one of two views of the same content, chosen by the width of the map's own container: the diagram at 672px and wider, and below that the text version (a list of the parts with their kinds, then a list of the connections). The text version is always in the page and is the screen reader fallback. Accepted: nothing is lost on a phone and nothing scrolls sideways.

- Three columns is the limit, and a fourth fails the build. Accepted for the same reason.
- `caption` and `todo` are accepted additions to the props the spec lists. `todo` is how a whole map is marked unconfirmed (D-039).
- Whether phones should also get a compact diagram is the Design Engineer's call in the design review or in FI-050. It does not block FI-032.

### D-045: The role row is a tab stop

The spec says the RoleRotator pauses on focus, so the row must be able to take focus. It is a labelled group (`site.hero.rolesLabel`) in the tab order, with the standard focus ring (D-028). Accepted.

- A touch does not count as hover, because a touch never leaves. A tap focuses the row and holds it until the next tap elsewhere.
- The row is as wide as the longest text once short forms are applied (29 characters), so the long role always shows its short form (D-012) and the row never changes size. Screen readers still get the full role.

### D-046: At 3.2× the cabin window's view must cover the screen

The intro's first beat is "the skyline fills the screen" and its second scales the camera from 3.2× to 1×. Read together: with `CabinWindow` scaled 3.2× about its centre, nothing but the view through the pane may be visible, at every viewport from 320px wide up, in portrait and landscape. The pane is a pill, so its rounded ends count. The Design Engineer sizes the pane to meet this (FI-015) and a unit test holds it; the spec's 3.2× stays as written.

Also accepted in FI-015: the illustration-only color variables (`--illo-*`) in `styles/globals.css`, which are not Tailwind colors, and `RunwayStrip`, which the ticket does not name but the runway needs.

### D-047: What draft copy may say

Extends D-033. A draft (`TODO(feevol) draft: …`) may word a headline, a principle, a practice or a working habit in the first person, because that is the copy the spec asks agents to draft and it stays hidden in production until Feevol approves it. A draft may not introduce a fact that is not already in the spec, Positioning or this file: no project, number, employer, date, link or quote. When a draft leans on something unconfirmed, the Spec & QA lead sends it to Feevol with the question attached.

## Sixth review round (2026-12-11)

### D-048: Hero details

- **The board flicker is CSS only.** The spec names the board flicker as one of five client islands. FI-020 does it with DotMatrix's CSS animation and ships no JavaScript for it. Accepted, as with D-038: the behaviour is met with less client code.
- **The intro seam.** While the intro plays, `<html>` carries `data-intro="playing"` (`components/intro/intro-state.ts`). The board's animations are paused under that attribute and run when it is removed. FI-023 sets and removes it.
- **The `<h1>` wraps the two name rows.** It still reads "Feevol Into" as visually hidden text and nothing else. Wrapping the rows gives the heading a visible box, so the focus ring shows when the runway or the Skip intro button moves focus to it.

### D-049: The dotted portrait is committed, and the build checks it

The spec says `scripts/dotify-portrait.ts` creates the dotted image "at build time". FI-022 generates `public/dots/IMG-01.svg` with a one-off command and commits it next to the photo. The SVG records the hash of its source photo, and the build fails, naming the command, when IMG-01 exists without its SVG or with the SVG of an older photo. Accepted: the spec's purpose (no runtime canvas, no client JavaScript) is met, and a photo can never ship un-dotted or stale. IMG-01 is therefore the one photo that is not "drop the file in": the FI-060 steps include `node scripts/dotify-portrait.ts`.

Code that a page imports must not make Turbopack trace the whole project: file-system paths are built from literals it can scope.

### D-050: Trees with async Server Components are tested with `renderServer`

`PhotoSlot` is an async Server Component, and synchronous test renderers cannot render it. One approach for everyone:

- `tests/unit/helpers/render-server.ts` (Dev B) renders a tree the way the build prerenders it. It is the shared helper for any test whose tree contains a `PhotoSlot`. It lands with the first of Dev B's pull requests to merge.
- Dev C moves `tests/unit/shell/page-shell.test.tsx` to it.
- A `<Suspense>` boundary added only so a synchronous test can render (Hero, Flight Log, About) is accepted until then. After the shell test moves, each section's owner removes it. Sections do not add new ones for this reason.

### D-051: One text measure, as a named utility

`SectionHeader`'s `intro` prop sets `max-w-[60ch]`, and the shell test rejects any `max-w-[` on the home page (the guard for D-026). The guard stays as it is. The Design Engineer adds a named utility for the reading measure to `styles/globals.css` and uses it in `SectionHeader`. Sections then pass their intro line through the `intro` prop; a section that rendered the line itself to get past the test (Flight Log) moves back to the prop. Nobody writes a literal measure.

### D-052: Interface wording in the Flight Log and the case study pages

Accepted. None of it states anything about Feevol.

- Flight Log `<h2>`: "Selected work".
- Case study buttons: "Open the live demo", "View the code". Bottom links: "Previous project", "Next project", in a `<nav>` named "More case studies". "Gallery", under the mono label "Photos". The flight data strip's accessible name: "Flight data".
- The plain word beside each case study section: Mission "The problem", Blueprint "Design", Systems map "Systems", Engine "Build", Landing "Outcome". They also form the runway labels (`BLUEPRINT / Design`).

### D-053: Spacing inside a case study page

Extends D-026. `section-y` is the rhythm of the home page's six sections. The sections inside a case study page may use a tighter rhythm with a hairline between them, because five sections at full spacing leave the page mostly empty. That rhythm is also defined once: the Design Engineer adds a named utility to `styles/globals.css` with the values they choose, and the case study components use it in place of literal padding classes.

### D-054: Case study facts are checked against the code

Extends D-039. For the three case studies drafted from public repos:

- A sentence that renders in production must hold against the code at the commit that was read, not only against a README, a planning document or Positioning. Where they differ, the page says what the code does, or the sentence is marked `TODO(feevol)`.
- A frontmatter value the spec gives (Frizko's `mission`, `stack`, `status`) stays as the spec has it, even where the repo differs, and the difference goes to Feevol.
- A link the public repo itself publishes (its homepage field) is a fact read from the repo and may be used as `demo`.
- What teammates built is described only as far as the commit history shows, without names.

## Feevol's decisions (2026-12-11, relayed by the team lead)

### D-055: The hero's greeting and name rows are a split-flap display

Feevol's decision. It amends the spec's "0. Hero" section, the "Board" line of Positioning's hero, and the DotMatrix scope for those rows.

- "HI! I'M", "FEEVOL" and "INTO" are drawn as an airport split-flap display (flipping tiles), not as dot-matrix. Where the spec says these letters "flicker into place", they flip into place.
- The Design Engineer builds an original `SplitFlap` component in `components/ui/`. It animates only `transform` and `opacity`. With reduced motion it shows the final text and does not move. The tiles are hidden from assistive technology and the same text sits beside them as visually hidden real text. Its animation is held while `<html>` carries `data-intro="playing"` (D-048) and runs when the attribute is removed.
- Dev A switches the three hero rows to `SplitFlap`. The `<h1>` still wraps the two name rows and reads "Feevol Into" (D-048). The rows keep one tile size between them and the layout still holds from 320px to 2560px.
- The role row (RoleRotator) and the header's FVLNT badge stay DotMatrix unless Feevol says otherwise. The Design Engineer recommends whether the role row should match.
- Everything else in FI-020 is unchanged. The issue's criteria are updated to match.

## Seventh review round (2026-12-11)

### D-056: The systems map switches to its diagram at a 920px container

Amends D-044. After the design review the diagram has 200 units between boxes and 12-unit mono text, so a three-column map is 920 units wide, and all six real maps are three-column. At the old 672px switch that text would be drawn at about 8.6px.

- The diagram shows when the map's container is 920px (57.5rem) or wider; below that the text version shows. At 920px a three-column map is drawn at 0.95, so its smallest text is 11.4px; from about 970px it is drawn 1:1.
- 920px is chosen over 968px because it is the content width at a 1024px viewport, where the desktop layout and the runway begin. Half a pixel under the 12px floor is accepted there so that the smallest desktop screens still get the diagram.
- The text version is unchanged and remains the screen reader fallback at every width.


## Feevol's decisions (2026-12-12, relayed by the team lead)

### D-057: The role row is split-flap too

Feevol's decision, for cohesion with D-055. It amends D-055's fourth bullet and the spec's RoleRotator description.

- The RoleRotator under the name rows is drawn with `SplitFlap`, not DotMatrix, so the whole board reads as one departure display. Each change of role flips the tiles to the next role.
- The rotation rules are unchanged (D-045, D-012): next role every 3000ms in order, looping; pauses on hover, on focus and while the tab is hidden; the row is a tab stop; the long role uses its short form; with reduced motion it shows "DEVELOPER & BUILDER" and stays still; screen readers get the full role list once with no live announcements; held while `<html>` carries `data-intro="playing"` (D-048).
- Layout follows the Design Engineer's recommendation: two rows of 16 tiles in the `light` colour, wrapping at word breaks, with blank tiles padding each row so the block never changes size between roles. Tiles stay legible at 320px.
- The header's FVLNT badge stays DotMatrix.
- FI-027 (#84) carries this change; its criteria are updated to match.

### D-058: Change request CR-01 adopted
Feevol's decision (2026-12-12). `docs/CR-01.md` holds the change request; where it conflicts with `docs/SPEC.md`, CR-01 wins, except where this entry says otherwise.
- The hero board stays split-flap (D-055, D-057): greeting, name and role rows use `SplitFlap`. CR-01's "amber dot-matrix, flickering into place" for those rows does not apply. The FVLNT badge stays DotMatrix. CR-01's role order, hover/focus/hidden pauses, reduced-motion behaviour and button targets (`#work`, `#horizon`) do apply.
- CR1-00 (finish the Hero, Feevol approves it on a preview) gates every other CR-01 ticket except CR1-01.
- Closed without merging, because CR-01 removes the work: #90 (runway mobile bar and case study mode), #91 (Engine), #92 (Blueprint), #95 (case-section utilities). #87 (desktop runway) stays open and is reworked under CR1-05.
- Open question carried into CR1-01: the Frizko description in CR-01 says "frozen seafood", which the Frizko repo does not support (see the earlier Frizko question). It is not shipped as written until Feevol confirms.

### D-059: Feevol's answers to the CR-01 questions
Feevol's decisions (2026-12-12), relayed by the team lead. They answer the CR1-01 questions.
- **Gallery events and photos:** ship with labelled placeholders for now (`TODO(feevol)` in `content/events.ts`, EVT PhotoSlots). The two existing community photo slots are not reused in the gallery.
- **AWS Community Day Davao:** removed everywhere, including as a gallery caption.
- **Certification:** show the official AWS Certified Cloud Practitioner badge image. Until Feevol supplies the badge file and the verification URL, the row keeps a `TODO(feevol)` placeholder; no badge artwork is drawn or downloaded by the team.
- **Frizko:** the CR-01 description ("…how Philippine frozen seafood is stored, matched and brought to market.") is confirmed. This closes the open Frizko question in D-058.
- **About:** keep the heading "A developer with a designer's eye and a systems mind." Remove the closing line "Built from Mindanao, for the world." and its field.
- **Contact (Horizon):** only the "Build with me" path remains; "Hire me" and "Invite me to speak" are removed. The intro line must no longer say "pick the one that fits"; its wording stays a `TODO(feevol) draft` until Feevol approves one.
- **JavaScript budget:** Feevol allows going beyond 120 KB. The home first-load budget becomes under 175 KB gzipped in total, with the project's own code under 40 KB, per the lead's earlier proposal. CR-01's "all budgets still pass" uses this number.
- **Hero portrait (IMG-01):** not supplied yet; the hero preview Feevol approves uses the placeholder.

## Feevol's decisions (2026-12-12, given directly)

### D-060: The intro plays on every home page load
Feevol's decision (2026-12-12): "when I refresh the main website, make the intro again." It replaces the spec's first-visit rule (Intro sequence).
- The intro plays on every full load of `/`, a refresh included. The pre-paint script no longer reads or writes `localStorage["fi:intro-seen"]`; the key is retired, and a flag left in a visitor's browser is ignored.
- Unchanged: it never plays on other pages, with `prefers-reduced-motion: reduce`, or without JavaScript. Skip and Esc still end it within 200ms and focus the hero heading. Client-side navigation back to `/` does not replay it.
- The spec's Intro sequence bullet and acceptance criterion, the overview line and the end-to-end test row are updated to match. Code: #120.
