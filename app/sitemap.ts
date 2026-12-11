import type { MetadataRoute } from "next";

import { getSitePaths } from "@/lib/seo/routes";
import { absoluteUrl } from "@/lib/seo/site-url";

// Generated at build from the routes: the home page and every file in content/projects/.
export default function sitemap(): MetadataRoute.Sitemap {
  return getSitePaths().map((path) => ({
    url: absoluteUrl(path),
    changeFrequency: "monthly",
    priority: path === "/" ? 1 : 0.8,
  }));
}
