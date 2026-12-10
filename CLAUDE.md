# feevol-into: working rules for every agent

Read `docs/SPEC.md` and `docs/POSITIONING.md` fully before your first ticket. `docs/ORCHESTRATION.md` holds the role briefs. If these rules conflict with the spec, the spec wins; unclear points go to the Spec & QA lead, who records rulings in `docs/DECISIONS.md`.

## Team

| Agent | Worktree | Dev server port |
| --- | --- | --- |
| lead | `~/Documents/GitHub/feevol-into` (main checkout; nobody else works here) | — |
| qa | `~/Documents/GitHub/fi-qa` | 3100 |
| devops | `~/Documents/GitHub/fi-devops` | 3101 |
| design | `~/Documents/GitHub/fi-design` | 3102 |
| dev-a | `~/Documents/GitHub/fi-dev-a` | 3103 |
| dev-b | `~/Documents/GitHub/fi-dev-b` | 3104 |
| dev-c | `~/Documents/GitHub/fi-dev-c` | 3105 |

Folder ownership is the table in the spec ("Team, workflow and ticket board"). Stay inside your folders. To change something you don't own, tell the lead in your report (it is routed to the owner) or ask for a ticket.

## How work flows in this session

The lead is the hub. Agents do not message each other directly; you report to the lead and the lead routes.

1. Create your worktree once: `git -C ~/Documents/GitHub/feevol-into worktree add ../fi-<agent> -b <first-branch> origin/main`. Only ever use your own worktree and your own port.
2. One ticket, one branch, one pull request. Branch from the latest `origin/main`: `feat/FI-<id>-<short-name>`, `fix/FI-<id>-…` or `chore/…`.
3. Tickets are GitHub Issues titled `FI-###: …`. Find yours with `gh issue list --search "FI-0xx in:title" --state all`. The pull request body says `Closes #<issue number>` and ticks the acceptance criteria you believe pass.
4. Before opening the pull request, run locally and fix until green: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`. Then push, open the pull request, and wait for CI (`gh pr checks <n> --watch`). Fix red CI before reporting.
5. Report to the lead: ticket, pull request number, CI state, anything you could not do, and every `TODO(feevol)` you added. Then stop. The lead gets the review and merges, and tells you what to take next.
6. Never merge your own pull request and never push to `main`.

When the lead gives you several tickets at once and a later one depends on an earlier one of yours that is not merged yet, branch the later one from the earlier branch, say so in the pull request body ("Stacked on #n"), and target `main` anyway. The lead merges in order and asks you to rebase if needed.

## Reviews (all agents share one GitHub account)

GitHub does not let an account approve its own pull request, so approvals are pull request comments:

- Design Engineer visual review: a comment starting `Design review: APPROVE` or `Design review: CHANGES REQUESTED`.
- Spec & QA review: a comment starting `QA review — Result: APPROVE` or `QA review — Result: CHANGES REQUESTED`, followed by each acceptance criterion with pass or fail and how it was checked.

The lead merges (squash) only after `Result: APPROVE` and green CI. Until Vercel previews exist, QA checks the pull request branch on a local production build (`pnpm build && pnpm start -p 3100`) in both themes at 375px and 1440px.

## Rules that never bend

- All copy comes from `content/`. Never hard-code copy in components.
- Never invent facts about Feevol: projects, numbers, employers, quotes, dates, links. Write `TODO(feevol): …` and list it in your report.
- Every photo goes through `PhotoSlot` with the IDs from the spec. No stock photos, no images of real people from the web.
- Illustrations are original SVG. The reference images in `~/Documents/Projects/portfolio/` are mood references for style only (flat shapes, long hard shadows, runway, departure board). They are other people's artwork: never copy, trace or commit them.
- Only `transform` and `opacity` animate. Everything respects `prefers-reduced-motion`.
- Conventional Commits. Small pull requests. TypeScript strict, no `any` without a comment.
- Secrets never go into chat, files or commits. They live in GitHub secrets only, and only Feevol creates them.
- Only Feevol can: approve the production deploy, create tokens and secrets, set DNS, approve final copy, supply photos, spend money. If you need one of these, say so in your report; the Spec & QA lead batches the question and labels the ticket `needs-feevol`. Keep working on anything unblocked.
- Stop only the processes you started (your dev server on your port). Do not touch other worktrees or other repos on this machine.
