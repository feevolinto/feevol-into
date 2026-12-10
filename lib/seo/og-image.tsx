import { ImageResponse } from "next/og";

import { site } from "@/content/site";

import { getOgTokens } from "./og-tokens";

/**
 * The one Open Graph image design (FI-045), used by the home page and every case study:
 * the night sky, the FVLNT badge, a label, a title and a line of text over a runway.
 *
 * Original flat shapes and site text only: no photos. The typeface is the one bundled
 * with `next/og`, so nothing is fetched from another origin at build or at runtime.
 * This is a draft layout for the Design Engineer's review.
 */

export const OG_SIZE = { width: 1200, height: 630 } as const;
export const OG_CONTENT_TYPE = "image/png";

export type OgImageContent = {
  /** Small line top right, e.g. "FLIGHT LOG / Work". */
  label: string;
  title: string;
  /** One or two lines under the title. Left out when not confirmed. */
  text?: string;
};

const DASHES = Array.from({ length: 9 }, (_, index) => index);

export function OgImage({ label, title, text }: OgImageContent) {
  const token = getOgTokens();

  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        backgroundImage: `linear-gradient(180deg, ${token["sky-top"]}, ${token["sky-bottom"]})`,
        color: token.ink,
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "56px 72px 0",
        }}
      >
        <div
          style={{
            display: "flex",
            padding: "12px 24px",
            borderRadius: 8,
            backgroundColor: token["board-bg"],
            color: token.accent,
            fontSize: 32,
            letterSpacing: 8,
          }}
        >
          {site.logo}
        </div>
        <div style={{ display: "flex", fontSize: 26, letterSpacing: 2, color: token["ink-muted"] }}>
          {label}
        </div>
      </div>

      <div style={{ display: "flex", flexDirection: "column", padding: "0 72px" }}>
        <div style={{ display: "flex", fontSize: 104, lineHeight: 1.05, letterSpacing: -2 }}>
          {title}
        </div>
        {text ? (
          <div
            style={{
              display: "flex",
              marginTop: 24,
              maxWidth: 980,
              fontSize: 36,
              lineHeight: 1.35,
              color: token["ink-muted"],
            }}
          >
            {text}
          </div>
        ) : null}
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          height: 72,
          padding: "0 72px",
          backgroundColor: token["board-bg"],
        }}
      >
        {DASHES.map((index) => (
          <div
            key={index}
            style={{
              display: "flex",
              width: 72,
              height: 8,
              backgroundColor: index === 0 ? token.accent : token["board-dot-off"],
            }}
          />
        ))}
      </div>
    </div>
  );
}

export function renderOgImage(content: OgImageContent): ImageResponse {
  return new ImageResponse(<OgImage {...content} />, OG_SIZE);
}
