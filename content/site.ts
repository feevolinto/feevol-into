/**
 * All site copy that is not a case study lives here. Components never hard-code copy.
 *
 * How this file is organised
 * - The first block (`name` … `links`) is the content model from docs/SPEC.md, key for key.
 * - After it, one block per area of the site, named after the area: `sections`, `nav`,
 *   `a11y`, `theme`, `intro`, `hero`, `flightLog`, `caseStudy`, `engine`, `blueprint`,
 *   `about`, `horizon`, `footer`. Add copy to the block of the area you own.
 *
 * Unconfirmed copy
 * - Anything Feevol has not confirmed is a string starting with `TODO(feevol): ` followed by
 *   what is missing. Never write a guess as if it were final.
 * - Do not render such a value directly. Pass it through the helpers in
 *   `@/lib/content/todo` (`isTodo`, `copy`, `copyList`), which hide it in production and
 *   keep it visible in previews.
 *
 * Changes go through a small pull request reviewed by Dev B.
 */
export const site = {
  // ── Content model (docs/SPEC.md, "Content model") ────────────────────────────────────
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
  roleShortForms: {
    "Community Lead, AWS Student Builder Group - UPMin": "Community Lead, AWS SBG UPMin",
  },
  identityLine: "Developer & Builder · Design and Systems Thinker",
  // Verbatim from docs/POSITIONING.md, "Short bio".
  bio: "I'm Feevol, a developer who builds products end to end. I design with intent and think in systems to create solutions that work, human-centered, and scale with purpose. Beyond building products, I cultivate tech communities as a Community Lead of AWS Student Builder Group - UPMin.",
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
  links: {
    github: "https://github.com/feevolinto",
    linkedin: "https://www.linkedin.com/in/feevolinto",
    email: "TODO(feevol): contact email address",
  },

  // ── Sections of the one-page site, in page order ─────────────────────────────────────
  // `id` is the anchor, `aviation` and `plain` are the two halves of the label
  // (SectionHeader shows both), `runwayLabel` is the `data-runway-label` value.
  sections: {
    home: { id: "home", aviation: "DEPARTURE", plain: "Home", runwayLabel: "DEPARTURE / Home" },
    work: { id: "work", aviation: "FLIGHT LOG", plain: "Work", runwayLabel: "FLIGHT LOG / Work" },
    engine: {
      id: "engine",
      aviation: "ENGINE",
      plain: "How I build",
      runwayLabel: "ENGINE / How I build",
    },
    blueprint: {
      id: "blueprint",
      aviation: "BLUEPRINT",
      plain: "How I design",
      runwayLabel: "BLUEPRINT / How I design",
    },
    about: {
      id: "about",
      aviation: "FLIGHT DECK",
      plain: "About",
      runwayLabel: "FLIGHT DECK / About",
    },
    horizon: {
      id: "horizon",
      aviation: "HORIZON",
      plain: "What's next",
      runwayLabel: "HORIZON / What's next",
    },
  },

  // ── Header navigation ───────────────────────────────────────────────────────────────
  nav: {
    links: [
      { label: "Work", href: "/#work" },
      { label: "How I build", href: "/#engine" },
      { label: "How I design", href: "/#blueprint" },
      { label: "About", href: "/#about" },
      { label: "Contact", href: "/#horizon" },
    ],
    runwayAriaLabel: "Sections",
  },

  // ── Accessibility and theme controls ────────────────────────────────────────────────
  a11y: {
    skipToContent: "Skip to content",
  },
  theme: {
    switchToNight: "Switch to night",
    switchToDawn: "Switch to dawn",
  },

  // ── Intro sequence (Dev A) ──────────────────────────────────────────────────────────
  intro: {
    skip: "Skip intro",
  },

  // ── Hero (Dev A) ────────────────────────────────────────────────────────────────────
  hero: {
    // The two full-size board rows under the greeting.
    boardLines: ["FEEVOL", "INTO"],
    // The role row shows this, and stays still, when reduced motion is on.
    reducedMotionRole: "Developer & Builder",
    primaryCta: { label: "View my work", href: "#work" },
    secondaryCta: { label: "Get in touch", href: "#horizon" },
  },

  // ── Flight Log (Dev B) ──────────────────────────────────────────────────────────────
  flightLog: {
    intro: "From blueprint to airborne.",
    cardLink: "Read case study",
    moreProjectsHeading: "More projects",
  },

  // ── Case study pages (Dev B) ────────────────────────────────────────────────────────
  caseStudy: {
    // Headings of the five body sections, keyed by the section id the loader returns.
    sectionLabels: {
      mission: "Mission",
      blueprint: "Blueprint",
      "systems-map": "Systems map",
      engine: "Engine",
      landing: "Landing",
    },
    dataStrip: { role: "ROLE", duration: "DURATION", stack: "STACK", status: "STATUS" },
    backToFlightLog: "Back to Flight Log",
  },

  // ── Engine: How I build (Dev C) ─────────────────────────────────────────────────────
  engine: {
    // One line per entry of `stack`, in the same order.
    stackUses: [
      { name: "AWS", use: "TODO(feevol): one line on what I use AWS for" },
      { name: "React", use: "TODO(feevol): one line on what I use React for" },
      { name: "Next.js", use: "TODO(feevol): one line on what I use Next.js for" },
      { name: "Swift", use: "TODO(feevol): one line on what I use Swift for" },
    ],
    shipSteps: ["Blueprint", "Build", "Test", "Ship"],
    practices: ["TODO(feevol): three or four short build practices"],
  },

  // ── Blueprint: How I design (Dev C) ─────────────────────────────────────────────────
  blueprint: {
    principles: ["TODO(feevol): three or four design principles"],
    processSteps: ["Understand", "Map", "Sketch", "Prototype", "Refine"],
    exampleCaption: "TODO(feevol): caption for the before-and-after example (IMG-26)",
  },

  // ── About: Flight Deck (Dev C) ──────────────────────────────────────────────────────
  about: {
    systemsThinking: "TODO(feevol): one paragraph on how I think in systems",
    communityCaseStudySlug: "aws-sbg-upmin",
    closingLine: "Built from Mindanao, for the world.",
  },

  // ── Horizon: What's next (Dev C) ────────────────────────────────────────────────────
  horizon: {
    // Each path is a `mailto:` link to `links.email` with `subject` pre-filled.
    contactPaths: [
      { id: "hire", label: "Hire me", subject: "Hiring: " },
      { id: "build", label: "Build with me", subject: "Collaboration: " },
      { id: "speak", label: "Invite me to speak", subject: "Speaking invite: " },
    ],
    linkLabels: { github: "GitHub", linkedin: "LinkedIn", email: "Email" },
  },

  // ── Footer (Dev C) ──────────────────────────────────────────────────────────────────
  footer: {
    copyright: "© 2026 Feevol Into",
  },
} as const;

export type Site = typeof site;
export type SectionKey = keyof Site["sections"];
export type SiteSection = Site["sections"][SectionKey];
export type ContactPath = Site["horizon"]["contactPaths"][number];
