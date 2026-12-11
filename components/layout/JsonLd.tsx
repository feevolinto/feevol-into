import { serializeJsonLd, type JsonLdObject } from "@/lib/seo/json-ld";

/**
 * Renders structured data as an inline `<script type="application/ld+json">`. Inline
 * scripts are allowed by the site's Content-Security-Policy (see next.config.ts).
 */
export function JsonLd({ data }: { data: JsonLdObject }) {
  return (
    <script
      type="application/ld+json"
      // The payload is built from content/ and `<` is escaped by serializeJsonLd.
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
    />
  );
}
