/**
 * Single source for page metadata. Every route's `head` calls `seo()` so
 * titles, descriptions, Open Graph and Twitter tags stay consistent.
 *
 * Set VITE_SITE_URL (e.g. https://example.com, no trailing slash) in the
 * deploy environment to emit canonical URLs and absolute OG URLs.
 */
export const SITE_NAME = "Riku Moni Dutta";
/** Site origin, from VITE_SITE_URL. Leave empty to skip canonical URLs. No trailing slash. */
export const SITE_URL: string = (import.meta.env.VITE_SITE_URL || "").replace(/\/$/, "");
export const DEFAULT_DESCRIPTION =
  "Riku Moni Dutta is a product designer working on healthcare, insurance and SaaS products.";
/** Self-hosted 1200x630 share image: public/og-default.jpg. Replace the file to change it. */
export const DEFAULT_OG_IMAGE = "/og-default.jpg";

interface SeoInput {
  /** Page title without the site suffix. Omit for the home page. */
  title?: string;
  description?: string;
  /** Path starting with "/", used for canonical + og:url. */
  path?: string;
  image?: string | null;
  type?: "website" | "article";
  noindex?: boolean;
  /** schema.org data for search engines. One object or a list; written as <script type="application/ld+json">. */
  jsonLd?: Record<string, unknown> | Record<string, unknown>[];
}

export function seo({
  title,
  description = DEFAULT_DESCRIPTION,
  path,
  image,
  type = "website",
  noindex = false,
  jsonLd,
}: SeoInput = {}) {
  const fullTitle = title ? `${title} - ${SITE_NAME}` : `${SITE_NAME} - Product Designer`;
  const url = SITE_URL && path !== undefined ? `${SITE_URL}${path}` : undefined;
  const rawImage = image || DEFAULT_OG_IMAGE;
  const ogImage = rawImage.startsWith("/") && SITE_URL ? `${SITE_URL}${rawImage}` : rawImage;

  return {
    meta: [
      { title: fullTitle },
      { name: "description", content: description },
      { property: "og:title", content: fullTitle },
      { property: "og:description", content: description },
      { property: "og:type", content: type },
      { property: "og:site_name", content: SITE_NAME },
      { property: "og:image", content: ogImage },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: fullTitle },
      { name: "twitter:description", content: description },
      { name: "twitter:image", content: ogImage },
      ...(url ? [{ property: "og:url", content: url }] : []),
      ...(noindex ? [{ name: "robots", content: "noindex, nofollow" }] : []),
    ],
    links: url ? [{ rel: "canonical", href: url }] : [],
    scripts: jsonLd
      ? [
          {
            type: "application/ld+json",
            children: JSON.stringify(Array.isArray(jsonLd) ? jsonLd : [jsonLd]),
          },
        ]
      : [],
  };
}

/** Profile links used in structured data. Keep in sync with Admin -> Settings. */
const SAME_AS: string[] = [];

/** schema.org Person: tells search engines who the site is about. */
export function personJsonLd(): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    name: SITE_NAME,
    jobTitle: "Product Designer",
    description: DEFAULT_DESCRIPTION,
    ...(SITE_URL ? { url: SITE_URL } : {}),
    sameAs: SAME_AS,
  };
}

/** schema.org BreadcrumbList, e.g. Home > Work > Case study. */
export function breadcrumbJsonLd(items: { name: string; path: string }[]): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      ...(SITE_URL ? { item: `${SITE_URL}${it.path}` } : {}),
    })),
  };
}
