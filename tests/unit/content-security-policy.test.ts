import { describe, expect, it } from "vitest";

import { buildContentSecurityPolicy } from "@/next.config";

function directive(policy: string, name: string): string {
  return policy.split("; ").find((part) => part.startsWith(`${name} `)) ?? "";
}

describe("buildContentSecurityPolicy", () => {
  it("allows only this origin in production", () => {
    const policy = buildContentSecurityPolicy({ dev: false, preview: false });

    expect(directive(policy, "script-src")).toBe("script-src 'self' 'unsafe-inline'");
    expect(directive(policy, "connect-src")).toBe("connect-src 'self'");
    expect(policy).not.toContain("vercel");
    expect(policy).not.toContain("unsafe-eval");
    expect(policy).toContain("frame-ancestors 'none'");
    expect(policy).toContain("upgrade-insecure-requests");
  });

  it("allows the Vercel toolbar on preview deploys only", () => {
    const policy = buildContentSecurityPolicy({ dev: false, preview: true });

    expect(directive(policy, "script-src")).toBe(
      "script-src 'self' 'unsafe-inline' https://vercel.live",
    );
    expect(directive(policy, "frame-src")).toBe("frame-src https://vercel.live");
    expect(policy).not.toContain("unsafe-eval");
  });

  it("allows eval and websockets in development only", () => {
    const policy = buildContentSecurityPolicy({ dev: true, preview: false });

    expect(directive(policy, "script-src")).toContain("'unsafe-eval'");
    expect(directive(policy, "connect-src")).toContain("ws:");
    expect(policy).not.toContain("upgrade-insecure-requests");
  });
});
