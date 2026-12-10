import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV !== "production";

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
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  // React's dev build uses eval for debugging; production never does.
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  // Dev needs websockets for hot reload.
  `connect-src 'self'${isDev ? " ws: wss:" : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  // Two years. `includeSubDomains` and `preload` are left out on purpose: they would
  // bind every subdomain of the custom domain, which is decided in FI-061.
  { key: "Strict-Transport-Security", value: "max-age=63072000" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value:
      "accelerometer=(), browsing-topics=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()",
  },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // `next dev` would otherwise write an AGENTS.md into every worktree. The team's
  // agent rules live in CLAUDE.md, so Next.js must not generate its own.
  agentRules: false,
  experimental: { agentUpgrade: false },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
