# Build spec

The approved design, 28 December 2026: Figma file `WScPYu2YkbCGP58aiLRxX9`, page "Canvas portfolio". Frames named "Old / …" or "Not chosen / …" are not part of it.

## Stack

Next.js (App Router, static but for the comment route), React, TypeScript strict, Tailwind CSS 4, Vitest. pnpm. No database, no analytics, no third-party scripts, no animation library: use CSS transitions, `@starting-style` and the Web Animations API.

`package.json` must provide `dev build start lint typecheck test format format:check`; CI runs them. Do not edit `vercel.json`, `.github/`, or `docs/`.

## Routes

- `/`: the landing. Hero, Ask box with five tabs, footer.
- `/about`: the flow canvas. `#where-it-started`, `#up-for-cs`, `#growing-builders`, `#sharing-what-i-learn`, `#competitions`, `#off-the-clock`, `#whats-next` open a chapter.
- Nav everywhere: "Feevol Into" (home), About, Say hi (opens the comment dialog), theme switch. No Projects link: Feevol removed it.

## Tokens (dark default, then light)

| Token | Dark | Light |
| --- | --- | --- |
| bg | #111113 | #f7f7f4 |
| panel | #1b1b1f | #ffffff |
| raise | #2a2a30 | #e9e9e4 |
| dot | #303037 | #d2d2cc |
| fg | #f4f4f1 | #17171a |
| mute | #a6a6af | #5a5a62 |
| ink (text on colour) | #17171b | #17171b |
| blue | #4b86ff | #2f66e8 |
| on-blue | #17171b | #ffffff |
| tomato | #ff6b45 | #ff6b45 |
| sky | #8fcbff | #8fcbff |
| lime | #c8ec6c | #c8ec6c |
| pink | #ffa6cf | #ffa6cf |
| code | #2a2a30 | #17171b |

Agent roles: Designer pink, Engineer lime, Business Analyst tomato, Community Builder sky.

Type: Google Sans Flex (Medium 500, SemiBold 600, Bold 700; headings -3% to -5% tracking), Caveat Bold for handwriting, Google Sans Code Medium for code. Self-host with `next/font`.

Background: a dot grid, 1.5px dots every 24px, on both routes. No tile mosaics, no airplanes, no doodles on the About landing.

**Highlighter:** a slightly tilted band, the role colour at 45% opacity, behind the lower half of handwritten words. The words stay `fg`. Never a thin underline.

## Placeholders

Missing facts are data: `{ todo: "What Feevol must supply" }`. `<Todo>` renders them as a dashed, muted pill when `NODE_ENV` is not production or `NEXT_PUBLIC_SHOW_TODOS=1`, and renders nothing in a production build. A layout must hold up either way. Never fill one in with an invented fact.

Open: dates for the UP degree, the scholarship, the AWS SBG lead role, Subay, NASA Space Apps and both certifications; the coffee photo; the three cold storage names and distances in the Frizko demo.

## Landing `/`

Reference: `landing-projects.png`.

Intro (`Intro`, `introScript`): on opening or reloading `/`, about 2.5s. The tagline, "that scale." dragged up to size by the Designer, "Feevol Into" small below. Any press, key or scroll skips it. Not on `/?tab=…`, on going back or on moves within the site.

Hero, centred: "I design [portrait chip] solutions / that scale." with "that's me!" and its arrow pointing at the chip (hovered, Feevol grows out of the top of the frame), a comment pin with Feevol's face that opens to "AWS Certified Cloud Practitioner · Aboitiz Scholar", each of which goes to its entry in Experience (for the certification, its certificate, where Feevol's cursor comes to say thanks), a blue selection box with handles and two dashed offsets round "that scale." On opening, the Engineer draws the dashed outlines and leaves; then the Designer drags the corner until the words reach them, holds for 3s, drags back and leaves. Below: "I'm Feevol Into, a software engineer and product designer." / "Also a [Business Analyst] and a [Tech Community Builder]". Then GitHub (https://github.com/feevolinto), LinkedIn (https://www.linkedin.com/in/feevolinto) with a ↗, `intofeevol@gmail.com` with a copy button that confirms, and "press C to leave a comment".

Ask box: a prompt line and five real tabs (`role="tablist"`, arrow keys). Choosing one types its question into the box and swaps the answer. The tab is in the URL (`/?tab=notes`) and survives refresh. "or pick one" is handwritten beside the tabs. The user may also type: match words to a tab, and say so plainly when nothing matches.

1. **Projects** "Show me what Feevol has built": carousel with a small "Selected works" under the cards, one card centred, neighbours peeking, "1 of 4", previous and next, swipe, arrow keys. Order and copy from `projects-all.png`:
   - Larpd. "Build your portfolio. Network with it." https://larpd.fvlnt.tech, `project-larpd`, lime
   - Frizko. "Cold Chain Intelligence Platform for Agentic Discovery and Matching for Frozen Seafood." https://frizko.vercel.app, `project-frizko` in a phone, sky
   - SolarScope PH. "AI-powered solar intelligence that helps Philippine homeowners, SMEs and institutions make data-driven solar investment decisions." https://github.com/feevolinto/solarscope-ph, `project-solarscope`, tomato
   - UP Siyasat. "A digital repository platform for University of the Philippines Mindanao built to preserve, organize, and expand access to the university's scholarly and institutional research outputs." https://github.com/feevolinto/UP-Siyasat, `project-siyasat`, pink
2. **Experience** "Where has Feevol made an impact?": an accordion styled as a commit line, see the three `experience-*.png`. Work (Founder, Software Engineer and Product Designer, Larpd; Founder, Software Engineer, Product Designer and Business Analyst, Frizko; Software Engineer, AWS SBG UP Mindanao; Product Designer and Business Analyst, ProVision; each with its dates and its tools as logos, no photos) · Certifications (AWS Certified Cloud Practitioner, Amazon Web Services, Nov 2026, `badge-cloud-practitioner`; AI Fluency, Anthropic; pressing a card, or its entry again, turns it round to `certificate-*`) · Community (Community Lead, AWS Student Builder Group, UP Mindanao; Event Lead, AWS Student Community Day Mindanao, 2026, "400+ builders showed up!"; Event Lead, Innovation Cup Mindanao, 2026) · Competitions (1st runner-up, Subay Hackathon; Top 30 out of 200, Enactus Philippines National Competition, 2026; Top 5 winner, AI Hackathon: MSME Edition, 2025, with ProVision; Product Designer, NASA Space Apps Challenge Valencia) · Education (BS Computer Science, University of the Philippines Mindanao; Aboitiz Future Leaders Scholar, Aboitiz Foundation, 2026, `aboitiz-moa-signing`). Ends "and I keep committing…", then three rows of tool logos that loop past each other (`content/tools.ts`; logos in `public/logos`, sources in its LICENSE). Community opens first.
3. **Community** "Who does Feevol build with?": Figma "New / Community A". "980+ members", "AWS Student Builder Group, UP Mindanao", then a fan of cards (`CardFan`), "I build tech communities, not just products." and "come join us!". Left to right: Meetups (AWS, `mini-meetup`) · Certification bootcamps (50+ nationwide, `certification-bootcamp`) · Community Day in front (Mindanao, 2026, `community-day`, "400+ participants") · Workshops (AWS · AI, `ai-workshop`) · Hackathons (Innovation Cup Mindanao, 2026, `innovation-cup`); Core team (`core-team`) waits behind. Hovering a card opens it to its whole photo; pressing one brings it to the front, and pressing the front one opens it, for touch and keyboard. Open, Meetups shows the mini, TD and year-end meetups by name, and Workshops goes through machine learning, data analytics, cloud computing and software development. Three cards show at a time on narrow screens, and phones get previous and next arrows under them.
4. **Speaking** "Where has Feevol spoken?": `speaking.png`. Choosing a talk changes the photo. Serverless Web Development, AWS Student Builder Group, UP Mindanao, Workshop, `serverless-workshop` · Panel Discussion, AWS Student Community Day Mindanao, Panel, `panel-stage` · Mind the Gap: AWS is doing what Universities are failing, AWS Community Day Davao, Talk, `mind-the-gap` · Introduction to AWS and AWS SBG, UP Mindanao BSCS Orientation, Talk, `bscs-orientation`. "want me at yours?" and "Invite me to speak" opens the comment dialog.
5. **Notes** "What has Feevol written?": `notes.png`, copy exactly as shown there. Links in order: https://builder.aws.com/content/3Nq3gYeX0yf3F0gDWPEwLDQvogq/larpd-the-aws-infrastructure-behind-a-networking-app (`article-larpd`), https://dev.to/feevol_into/my-ci-minutes-ran-out-before-breakfast-heres-how-i-fixed-my-builds-with-a-self-hosted-github-ndd (`article-ci`), https://builder.aws.com/content/3MvTt4LPJNkAjMYhDnR3rmSc6fn/bingo-how-side-quests-orchestrated-400-builders-at-aws-student-community-day-mindanao-2026 (`article-bingo`), https://dev.to/up_min_sparcs/from-zero-to-full-stack-getting-started-with-your-first-mern-mongodb-expressjs-reactjs-5c35 (`article-mern`), published research https://animorepository.dlsu.edu.ph/dlsushsresconproceedings/vol5/iss3/6/

On the first answer only, the agent cursors place the pieces (`landing-agents-building.png`). Asking, by a tab or by typing, scrolls the answer up, thinks for about a second and then writes it out word by word, pictures fading in as it gets to them, in at most 2.2s. The send button shows it (`SendIcon`): a wave of dots while thinking, a turning ring round a stop square while writing, then the arrow again. Pressing it, or touching the answer, finishes it. Arrow keys show it at once; reduced motion gets a quick fade.

Footer: "Think beyond. Build without limits.", "come say hi!", "Leave a comment", "Built from Mindanao, for the world."

**Comment dialog:** native `<dialog>`, headed "Let's work together": name, email and message, all required. Send posts to `app/api/comment`, which emails intofeevol@gmail.com through Resend (`RESEND_API_KEY`, set in Vercel; the Resend account must belong to that address). Spam: same-site only, a hidden trap field, five per visitor per 10 minutes. If sending fails the text stays and a link opens the visitor's own mail app with it. `C` opens it unless the visitor is typing or holding a modifier key.

## About `/about`

References: `about-landing.png`, `about-canvas-unbuilt.png`, `about-canvas-built.png`, `how-*.png`, `geometry.json` (positions and sizes of every piece, in world units).

World 7940 x 2620, two rows of four, centres at x = 1030 + 1960 × column. Top row left to right: landing, where it started, UP for CS, growing builders. Bottom row right to left: sharing what I learn, competitions, off the clock, what's next.

**Wide screens (1024px and up, 640px tall and up):** a canvas filling the window. It opens on the landing. Drag or wheel pans, pinch or ctrl+wheel zooms about the cursor within limits, and the camera flies to a chapter when a folder, hash or control asks. A small toolbar in the middle of the bottom edge gives the chapter list, pointer and hand, comment, start over, a tour, reveal all, zoom and fit. Once everything is built the tour button becomes Rewatch, which shows the empty canvas from above and then builds it all again. A minimap sits in the corner from 1100px. Content fades out under the header and the toolbar. Panning writes `transform` directly, never React state per frame, and the flight can be interrupted. Chapters far off screen skip rendering cost.

**Smaller screens:** the same chapters stacked in story order with ordinary page scrolling, each laid out for the width. Nothing overlaps, no sideways scroll at 320px. Not a shrunken canvas.

**Landing:** portrait on a sky rounded square, "hi, I'm Feevol!", the sentence below, and six folders: growing builders, competitions, UP for CS, off the clock, where it started, sharing what I learn. Verbatim sentence: "a developer who builds products end to end. I *design with intent* and *think in systems* to create solutions that work, stay *human-centered* and *scale with purpose.*" (highlighters pink, sky, tomato, lime). Hovering or focusing a folder tips its front open and fans its photos out (`how-folders.png`); clicking goes to the chapter. On touch the first tap opens, the second goes.

**Unbuilt chapters:** on wide screens each starts as a dashed frame, a name tab and a "+ Build …" button, states in `how-build-button.png`. The whole frame is clickable. Labels: Build where it started, Build UP for CS, Build the community, Build what I share, Build competitions, Build off the clock, Build what's next. On click, agent cursors each take hold of a frame, drag it into its dashed place and go for the next, in about 3s (`how-agents-build.png`). Then the Engineer pulls the arrow out of the chapter before by its tip and anchors it on this one (`WireDrag`). It stays built for the session. Flying there by folder also builds it. On smaller screens chapters are already built. Server HTML contains all chapter text, so it reads without JavaScript.

Chapters, copy exactly as in `geometry.json`:

1. **It started with a hackathon.** Night slider (`how-night-slider.png`): a real range input, sunset to sunrise. Sky, sun and moon follow it; the laptop shows "what if…?", then code, then `hackathon-stage`. The count stays "0 hours of sleep". Photos `hackathon-team`, `hackathon-product`.
2. **Then I went to UP for CS.** ID card on a lanyard that tilts towards the pointer (`how-id-card.png`). UP Siyasat text, `siyasat-team`, `siyasat-poster`.
3. **Then I grew builders.** The server (`how-server.png`, `server-parts/`) comes apart; each part is a button showing its photos, and hovering or tapping the photos brings the next one to the front: workshops (`sbg-workshop`, `serverless-workshop`), talks (`talk-speaking`, `bscs-orientation`), hackathons, the AWS board (`innovation-cup`, `innovation-cup-3`, `innovation-cup-2`), the team (`core-team`, `year-end-meetup`), community events (`community-day`, `tutorials-dojo-meetup`, `ai-workshop`). The hackathons part also says what Innovation Cup produced: "120+ new founders, 25+ new projects and ventures".
4. **I share what I learn.** Photo stack that fans out (`serverless-workshop`, `serverless-screen`), `panel-stage`, `innovation-cup-portrait`, and "I want to cultivate the next generation of builders from Mindanao and beyond."
5. **Then came the competitions.** Three photos; choosing one changes text, panel and result (`how-competitions.png`). The Frizko panel is a scripted demo (`how-frizko-chat.png`) labelled as a sample: it never claims a live result.
6. **Off the clock.** Desk (`how-desk.png`, `desk.svg`, `camera.svg`): the code types once; a line lights up its photos; the camera prints one. Photos volleyball, harbin, volunteering, shanghai, bros, vietnam, and the coffee todo.
7. **What are we building next?** Message box that opens the comment dialog with the text carried over, links, all four agents, "that's all four of me", "Built from Mindanao, for the world."

## Quality bar

- WCAG 2.2 AA. Everything works by keyboard, with visible focus. Hit targets 44px on touch.
- Once something is built its agents leave. Feevol's is the only cursor that stays.
- Feevol's cursor (`FeevolCursor`): starts at the portrait and strolls round the `data-feevol` elements of the page, near ones at a time, on the landing page the header too while at the top. Slow on purpose: 1.4 to 3.6s a glide, then a stop and a rest. It does not follow the visitor's scrolling or panning. It frames most of them; those set to `"hover"` (links, tabs, buttons, the photo) it hovers, which shows their `hover:` styles. It never clicks, and waits while the visitor types. It fades near the visitor's pointer. The site's icon is the FAVICON frame in Figma. Shared links show `app/opengraph-image.png`, a 1200x630 picture of the landing page in dark: take it anew when the hero changes.
- `prefers-reduced-motion`: no movement; opacity and colour changes stay. The camera jumps, code is already typed, chapters fade in.
- Easing `cubic-bezier(0.23, 1, 0.32, 1)` entering, `cubic-bezier(0.77, 0, 0.175, 1)` moving. UI motion under 300ms, camera about 700ms. Animate only transform and opacity. No animation on tab switches by keyboard.
- Theme: dark default, light by switch, remembered, no flash on load, `color-scheme` set.
- Images through `next/image` with real alt text. No layout shift.
- Unit tests for behaviour that can break: tabs and URL, ask matching, todo visibility, comment link, theme, camera maths, chapter build state, night slider, competitions switcher.
