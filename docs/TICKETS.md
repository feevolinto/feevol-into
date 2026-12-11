# Ticket index

Tickets are GitHub Issues on the Project board **[Feevol Into — v1 build](https://github.com/users/feevolinto/projects/2)** (columns: Backlog → Ready → In progress → In review → QA → Done). The issue is the ticket of record: it holds the description, the acceptance criteria and the spec links. This table is the lookup from FI id to issue number.

- Find a ticket: `gh issue list --search "FI-0xx in:title" --state all`
- A ticket moves to Ready only when everything in "Depends on" is Done (see D-005 and D-006 in [DECISIONS.md](DECISIONS.md)).
- "Needs Feevol" means the issue carries the `needs-feevol` label: part of it waits on an answer or action only Feevol can give. Unblocked parts of the ticket still go ahead.
- "M2 done" means FI-020 to FI-045 (including FI-026 and FI-027) are all Done and the M2 gate has passed.

| FI id | Issue | Ticket | Owner | Depends on | Milestone | Needs Feevol |
| --- | --- | --- | --- | --- | --- | --- |
| FI-001 | #2 | Scaffold Next.js app: pnpm, strict TypeScript, Tailwind v4, ESLint, Prettier, `.nvmrc` | DevOps | — | M0 |  |
| FI-002 | #3 | `ci.yml`: lint, typecheck, unit tests, build | DevOps | FI-001 (#2) | M0 |  |
| FI-003 | #4 | Branch protection, PR template, CODEOWNERS, labels, Project board | DevOps | FI-001 (#2) | M0 |  |
| FI-004 | #5 | Vercel project, turn off Git auto-deploys, secrets, `preview.yml` | DevOps | FI-002 (#3) | M0 | yes |
| FI-005 | #6 | Add spec and positioning to `docs/`, create every ticket as an issue | Spec & QA | FI-003 (#4) | M0 |  |
| FI-006 | #7 | Ask Feevol for the domain, LinkedIn URL, contact email and AwAir/ProVision links | Spec & QA | — | M0 |  |
| FI-010 | #8 | Design tokens, both themes, fonts, type scale | Design Engineer | FI-001 (#2) | M1 |  |
| FI-011 | #9 | ThemeProvider, pre-paint theme script, ThemeToggle | Design Engineer | FI-010 (#8) | M1 |  |
| FI-012 | #10 | DotMatrix component and 5×7 glyph map | Design Engineer | FI-010 (#8) | M1 |  |
| FI-013 | #11 | PhotoSlot, `check:photos` script | Design Engineer | FI-010 (#8) | M1 |  |
| FI-014 | #12 | Button, Badge, SectionHeader, Card | Design Engineer | FI-010 (#8) | M1 |  |
| FI-015 | #13 | Illustrations set 1: skyline (dawn and night), cabin window, plane exterior, runway plane | Design Engineer | FI-010 (#8) | M1 |  |
| FI-016 | #14 | Illustrations set 2: terminal backdrop, jet engine, blueprint grid, horizon | Design Engineer | FI-010 (#8) | M1 |  |
| FI-017 | #15 | Content layer: `site.ts`, Zod schemas, MDX pipeline, project loader | Dev B | FI-001 (#2) | M1 |  |
| FI-018 | #16 | Page shell: section stubs with anchors and runway labels, skip link | Dev C | FI-001 (#2) | M1 |  |
| FI-019 | #70 | Site icon: an original SVG favicon (D-043) | Design Engineer | FI-010 (#8) | M1 |  |
| FI-020 | #17 | Hero layout, board and buttons | Dev A | FI-012 (#10), FI-014 (#12), FI-018 (#16) | M2 |  |
| FI-021 | #18 | RoleRotator | Dev A | FI-012 (#10) | M2 |  |
| FI-022 | #19 | DotPortrait and `dotify-portrait` script | Dev A | FI-013 (#11) | M2 |  |
| FI-023 | #20 | Intro sequence | Dev A | FI-011 (#9), FI-015 (#13) | M2 |  |
| FI-024 | #21 | Scroll runway, desktop | Dev A | FI-015 (#13), FI-018 (#16) | M2 |  |
| FI-025 | #22 | Runway mobile bar and case study mode | Dev A | FI-024 (#21) | M2 |  |
| FI-026 | #83 | SplitFlap component: split-flap display for the hero board (D-055) | Design Engineer | FI-010 (#8) | M2 |  |
| FI-027 | #84 | Hero board rows on SplitFlap (D-055) | Dev A | FI-026 (#83), FI-020 (#17) | M2 |  |
| FI-030 | #23 | Flight Log section and project cards | Dev B | FI-014 (#12), FI-017 (#15) | M2 |  |
| FI-031 | #24 | Case study page template and flight data strip | Dev B | FI-017 (#15) | M2 |  |
| FI-032 | #25 | SystemsMap component | Dev B | FI-014 (#12) | M2 |  |
| FI-033 | #26 | Case study content: Frizko, SolarScope PH, UP Siyasat (drafted from the repos) | Dev B | FI-031 (#24) | M2 | yes |
| FI-034 | #27 | Case study content: AwAir, ProVision, AWS SBG UPMin | Dev B | FI-031 (#24), FI-006 (#7) | M2 | yes |
| FI-035 | #28 | More projects list | Dev B | FI-030 (#23) | M2 |  |
| FI-040 | #29 | Header, mobile menu, footer | Dev C | FI-014 (#12) | M2 | yes |
| FI-041 | #30 | Engine section | Dev C | FI-014 (#12), FI-016 (#14) | M2 | yes |
| FI-042 | #31 | Blueprint section | Dev C | FI-014 (#12), FI-016 (#14) | M2 | yes |
| FI-043 | #32 | About section with stats and recognition | Dev C | FI-014 (#12) | M2 |  |
| FI-044 | #33 | Horizon section and contact paths | Dev C | FI-014 (#12), FI-016 (#14) | M2 | yes |
| FI-045 | #34 | SEO: metadata, Open Graph images, JSON-LD, sitemap, robots | Dev C | FI-017 (#15) | M2 |  |
| FI-050 | #35 | Night theme pass on every section | Design Engineer | M2 done | M3 |  |
| FI-051 | #36 | Motion polish and reduced-motion audit | Dev A | M2 done | M3 |  |
| FI-052 | #37 | E2E, axe and visual regression suites; `e2e.yml` | Spec & QA (DevOps wires the workflow) | M2 done | M3 |  |
| FI-053 | #38 | `lighthouse.yml` and fixes until budgets pass | DevOps, with section owners | M2 done | M3 |  |
| FI-054 | #39 | Cross-device QA pass, bug triage | Spec & QA | FI-052 (#37) | M3 |  |
| FI-060 | #40 | Real photos and final copy in; `check:photos --strict` passes | Spec & QA with Dev B | Feevol's photos | M4 | yes |
| FI-061 | #41 | `production.yml`, production environment approval, custom domain | DevOps | FI-006 (#7) | M4 | yes |
| FI-062 | #42 | Release checklist and v1.0.0 | Spec & QA | FI-060 (#40), FI-061 (#41) | M4 | yes |
