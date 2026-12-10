import type { MetadataRoute } from "next";

import { absoluteUrl } from "@/lib/seo/site-url";

// Generated at build. Every page is public; previews are kept out of search by Vercel.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
