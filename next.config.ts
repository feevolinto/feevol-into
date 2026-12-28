import type { NextConfig } from "next";

/**
 * Content-Security-Policy
 *
 * Every route is prerendered, so the policy is one static header.
 *
 * `script-src` needs 'unsafe-inline': the App Router streams each page's payload
 * as inline scripts whose content differs per build, and a nonce would force every
 * route to render dynamically. Do not add a hash or a nonce for one script (such as
 * the theme script): browsers then ignore 'unsafe-inline' and hydration breaks.
 *
 * `style-src` needs 'unsafe-inline' for inline `style` attributes. Fonts are
 * self-hosted by `next/font`.
 *
 * Vercel injects its toolbar from vercel.live on preview deploys, so those origins
 * are allowed only when VERCEL_ENV is "preview".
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
  // bind every subdomain of the custom domain.
  { key: "Strict-Transport-Security", value: "max-age=63072000" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Only features Chromium recognizes: an unknown name logs a console warning.
  {
    key: "Permissions-Policy",
    value:
      "accelerometer=(), camera=(), geolocation=(), gyroscope=(), magnetometer=(), microphone=(), payment=(), usb=()",
  },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  // Agent rules live in CLAUDE.md, so Next.js must not generate an AGENTS.md.
  agentRules: false,
  experimental: { agentUpgrade: false },
  // AVIF first, so browsers that accept it get it. The default is WebP only.
  images: { formats: ["image/avif", "image/webp"] },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
