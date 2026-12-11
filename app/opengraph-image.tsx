import { site } from "@/content/site";
import { homeTitle } from "@/lib/seo/metadata";
import { OG_CONTENT_TYPE, OG_SIZE, renderOgImage } from "@/lib/seo/og-image";

// The home page's Open Graph image, generated at build (FI-045).
export const alt = homeTitle;
export const size = OG_SIZE;
export const contentType = OG_CONTENT_TYPE;

export default function Image() {
  return renderOgImage({
    label: site.sections.home.runwayLabel,
    title: site.name,
    text: site.identityLine,
  });
}
