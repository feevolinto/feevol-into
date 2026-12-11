import { readFileSync } from "node:fs";
import path from "node:path";

import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { JsonLd } from "@/components/layout/JsonLd";
import { site } from "@/content/site";
import { getProjectSlugs } from "@/lib/content";
import { buildCaseStudyJsonLd, buildPersonJsonLd, serializeJsonLd } from "@/lib/seo/json-ld";
import {
  buildCaseStudyMetadata,
  buildHomeMetadata,
  buildRootMetadata,
  homeTitle,
} from "@/lib/seo/metadata";
import { parseNightTokens } from "@/lib/seo/og-tokens";
import { getSitePaths } from "@/lib/seo/routes";
import { absoluteUrl, canonicalPath, getSiteUrl, isPreviewBuild } from "@/lib/seo/site-url";

const production = {};
const preview = { VERCEL_ENV: "preview" };
const previewWithUrl = { VERCEL_ENV: "preview", VERCEL_URL: "fi-preview-abc.vercel.app" };

const project = {
  slug: "sample-project",
  title: "Sample Project",
  mission: "A fixture mission line.",
  stack: ["Next.js", "TODO(feevol): the rest of the stack"],
  repo: "https://example.com/repo",
  demo: null,
};
const unconfirmed = { ...project, mission: "TODO(feevol): the mission line" };

describe("site URL", () => {
  it("is the confirmed domain, written once in content/site.ts", () => {
    expect(site.url).toBe("https://fvlnt.tech");
    expect(getSiteUrl(production)).toBe(site.url);
    expect(absoluteUrl("/", production)).toBe("https://fvlnt.tech");
    expect(absoluteUrl("/work/frizko", production)).toBe("https://fvlnt.tech/work/frizko");
  });

  it("does not claim the production address on a preview build", () => {
    expect(isPreviewBuild(production)).toBe(false);
    expect(isPreviewBuild(preview)).toBe(true);
    expect(isPreviewBuild({ NEXT_PUBLIC_VERCEL_ENV: "preview" })).toBe(true);
    expect(getSiteUrl(previewWithUrl)).toBe("https://fi-preview-abc.vercel.app");
    expect(canonicalPath("/", preview)).toBeUndefined();
    expect(canonicalPath("/work/frizko", production)).toBe("/work/frizko");
  });

  it("falls back to the site URL when a preview build has no address of its own", () => {
    expect(getSiteUrl(preview)).toBe(site.url);
  });
});

describe("metadata builders", () => {
  it("root: base URL, title template and defaults from content", () => {
    const metadata = buildRootMetadata(production);

    expect(String(metadata.metadataBase)).toBe("https://fvlnt.tech/");
    expect(metadata.title).toEqual({ default: homeTitle, template: `%s · ${site.name}` });
    expect(metadata.description).toBe(site.identityLine);
    expect(metadata.alternates).toBeUndefined();
  });

  it("home: own title, the bio as description and the root canonical", () => {
    const metadata = buildHomeMetadata(production);

    expect(metadata.title).toEqual({ absolute: `${site.name} — ${site.identityLine}` });
    expect(metadata.description).toBe(site.bio);
    expect(metadata.alternates?.canonical).toBe("/");
    expect(metadata.openGraph).toMatchObject({ url: "/", title: homeTitle });
  });

  it("case study: own title, mission as description and its own canonical", () => {
    const metadata = buildCaseStudyMetadata(project, production);

    expect(metadata.title).toBe("Sample Project");
    expect(metadata.description).toBe("A fixture mission line.");
    expect(metadata.alternates?.canonical).toBe("/work/sample-project");
    expect(metadata.openGraph).toMatchObject({
      type: "article",
      url: "/work/sample-project",
      title: `Sample Project · ${site.name}`,
    });
  });

  it("case study: lists its Open Graph image with alt text that names the project", () => {
    const metadata = buildCaseStudyMetadata(project, production);
    const image = {
      url: "/work/sample-project/opengraph-image",
      width: 1200,
      height: 630,
      type: "image/png",
      alt: `Sample Project · ${site.name}`,
    };

    expect(metadata.openGraph?.images).toEqual([image]);
    expect(metadata.twitter?.images).toEqual([image]);
  });

  it("emits no canonical on a preview build", () => {
    expect(buildHomeMetadata(preview).alternates?.canonical).toBeUndefined();
    expect(buildCaseStudyMetadata(project, preview).alternates?.canonical).toBeUndefined();
  });

  it("never emits a TODO(feevol) value", () => {
    const metadata = buildCaseStudyMetadata(unconfirmed, production);

    expect(metadata.description).toBeUndefined();
    expect(JSON.stringify(metadata)).not.toContain("TODO(feevol)");
    expect(JSON.stringify(buildHomeMetadata(production))).not.toContain("TODO(feevol)");
    expect(JSON.stringify(buildRootMetadata(production))).not.toContain("TODO(feevol)");
  });
});

describe("JSON-LD", () => {
  it("Person: name, roles, sameAs links and memberOf the community group", () => {
    expect(buildPersonJsonLd(production)).toEqual({
      "@context": "https://schema.org",
      "@type": "Person",
      name: "Feevol Into",
      url: "https://fvlnt.tech",
      description: site.bio,
      jobTitle: [...site.roles],
      sameAs: ["https://github.com/feevolinto", "https://www.linkedin.com/in/feevolinto"],
      memberOf: { "@type": "Organization", name: "AWS Student Builder Group - UPMin" },
    });
  });

  it("CreativeWork: title, URL, mission, confirmed stack and links, and the author", () => {
    expect(buildCaseStudyJsonLd(project, production)).toEqual({
      "@context": "https://schema.org",
      "@type": "CreativeWork",
      name: "Sample Project",
      headline: "Sample Project",
      url: "https://fvlnt.tech/work/sample-project",
      mainEntityOfPage: "https://fvlnt.tech/work/sample-project",
      description: "A fixture mission line.",
      keywords: ["Next.js"],
      sameAs: ["https://example.com/repo"],
      inLanguage: "en",
      author: { "@type": "Person", name: "Feevol Into", url: "https://fvlnt.tech" },
      creator: { "@type": "Person", name: "Feevol Into", url: "https://fvlnt.tech" },
    });
  });

  it("leaves out TODO(feevol) values and empty lists", () => {
    const data = buildCaseStudyJsonLd(
      { ...unconfirmed, stack: ["TODO(feevol): stack"], repo: "TODO(feevol): repo link" },
      production,
    );

    expect(data).not.toHaveProperty("description");
    expect(data).not.toHaveProperty("keywords");
    expect(data).not.toHaveProperty("sameAs");
    expect(serializeJsonLd(data)).not.toContain("TODO(feevol)");
  });

  it("escapes < so a value cannot close the script tag", () => {
    const text = serializeJsonLd({ name: "</script><script>alert(1)</script>" });

    expect(text).not.toContain("<");
    expect(JSON.parse(text)).toEqual({ name: "</script><script>alert(1)</script>" });
  });

  it("renders as an inline application/ld+json script", () => {
    const { container } = render(<JsonLd data={buildPersonJsonLd(production)} />);
    const script = container.querySelector('script[type="application/ld+json"]');

    expect(JSON.parse(script?.textContent ?? "")).toMatchObject({ "@type": "Person" });
  });
});

describe("sitemap and robots", () => {
  it("lists the home page and every case study", () => {
    const slugs = getProjectSlugs();

    expect(slugs.length).toBeGreaterThan(0);
    expect(getSitePaths(["a", "b"])).toEqual(["/", "/work/a", "/work/b"]);
    expect(sitemap().map((entry) => entry.url)).toEqual([
      site.url,
      ...slugs.map((slug) => `${site.url}/work/${slug}`),
    ]);
  });

  it("allows every page and points at the sitemap", () => {
    expect(robots()).toEqual({
      rules: { userAgent: "*", allow: "/" },
      sitemap: `${site.url}/sitemap.xml`,
    });
  });
});

describe("Open Graph image colours", () => {
  it("reads every colour it needs from the night theme in styles/globals.css", () => {
    const css = readFileSync(path.join(process.cwd(), "styles", "globals.css"), "utf8");
    const tokens = parseNightTokens(css);

    expect(Object.keys(tokens).sort()).toEqual([
      "accent",
      "board-bg",
      "board-dot-off",
      "brand",
      "ink",
      "ink-muted",
      "sky-bottom",
      "sky-top",
    ]);
    for (const value of Object.values(tokens)) expect(value).toMatch(/^#[0-9a-f]{6}$/i);
  });

  it("fails with a clear message when a token is missing", () => {
    expect(() => parseNightTokens(":root { --ink: #000000; }")).toThrow(/night/);
    expect(() => parseNightTokens('[data-theme="night"] { --ink: #000000; }')).toThrow(/--sky-top/);
  });
});
