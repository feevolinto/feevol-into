import type { NextConfig } from "next";

/**
 * Content-Security-Policy
 *
 * Every route is prerendered (SSG), so the policy is one static header.
 *
 * Why `script-src` carries 'unsafe-inline' and not a hash or a nonce:
 * - The App Router streams each page's React payload as inline
 *   `<script>self.__next_f.push(...)</script>` tags. Their content differs per
 *   page and per build, so their hashes cannot be listed here.
 * - A nonce needs a fresh value per request, which forces every route to render
 *   dynamically. The spec requires all routes to stay static.
 * - A browser ignores 'unsafe-inline' as soon as the same directive holds a hash
 *   or a nonce. Adding a hash for one script would therefore block Next.js's own
 *   inline scripts and break hydration.
 *
 * So for the pre-paint theme script (FI-011): render it as a plain inline
 * `<script>` in `<head>`. It is allowed as-is. Do NOT add a hash or nonce for it,
 * and do not load it from another origin.
 *
 * What still protects the site: scripts load only from this origin (no third-party
 * hosts, no `eval` in production), plugins and framing are off, and `base-uri` and
 * `form-action` are locked to this origin. The site takes no user input and has no
 * backend.
 *
 * `style-src` needs 'unsafe-inline' because Motion, `next/image` and `next/font`
 * write inline styles. Fonts are self-hosted by `next/font`, so `font-src 'self'`
 * is enough. To add any external origin, ask DevOps for a change here.
 *
 * Preview deploys only: Vercel injects its toolbar from vercel.live, so those
 * origins are allowed when VERCEL_ENV is "preview". Production never allows them.
 * Tests that should measure the site without the toolbar (Playwright, Lighthouse)
 * send the request header `x-vercel-skip-toolbar: 1`.
 */
export function buildContentSecurityPolicy({
  dev,
  preview,
}: {
  /** `next dev`: React's dev build needs eval, and hot reload needs websockets. */
  dev: boolean;
  /** A Vercel preview deploy: the Vercel toolbar (comments on previews) loads from vercel.live. */
  preview: boolean;
}): string {
  const toolbar = (sources: string) => (preview ? ` ${sources}` : "");

  return [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${dev ? " 'unsafe-eval'" : ""}${toolbar("https://vercel.live")}`,
    `style-src 'self' 'unsafe-inline'${toolbar("https://vercel.live")}`,
    `img-src 'self' data: blob:${toolbar("https://vercel.live https://vercel.com")}`,
    `font-src 'self'${toolbar("https://vercel.live https://assets.vercel.com")}`,
    `connect-src 'self'${dev ? " ws: wss:" : ""}${toolbar("https://vercel.live wss://ws-us3.pusher.com")}`,
    ...(preview ? ["frame-src https://vercel.live"] : []),
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(dev ? [] : ["upgrade-insecure-requests"]),
  ].join("; ");
}

const contentSecurityPolicy = buildContentSecurityPolicy({
  dev: process.env.NODE_ENV !== "production",
  // Set by `vercel build` for preview deploys, and explicitly in preview.yml.
  preview: process.env.VERCEL_ENV === "preview",
});

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  // Two years. `includeSubDomains` and `preload` are left out on purpose: they would
  // bind every subdomain of the custom domain, which is decided in FI-061.
  { key: "Strict-Transport-Security", value: "max-age=63072000" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Only features Chromium recognizes: an unknown name logs a console warning on
  // every page, which costs Lighthouse Best Practices points.
  {
    key: "Permissions-Policy",
    value:
      "accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()",
  },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // `next dev` would otherwise write an AGENTS.md into every worktree. The team's
  // agent rules live in CLAUDE.md, so Next.js must not generate its own.
  agentRules: false,
  experimental: { agentUpgrade: false },
  // The spec asks for AVIF and WebP. Next.js serves WebP only unless told otherwise.
  // AVIF comes first, so browsers that accept it get it.
  images: { formats: ["image/avif", "image/webp"] },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
