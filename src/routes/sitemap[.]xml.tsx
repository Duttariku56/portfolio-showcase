import { createFileRoute } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { CASE_STUDY_PAGES } from "@/data/caseStudyPages";
import { SITE_URL } from "@/lib/seo";

// "/photos" is added below only when at least one photo is published.
const STATIC_PATHS = ["/", "/work", "/about", "/skills", "/achievements", "/contact"];

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const origin = SITE_URL || new URL(request.url).origin;
        const { data } = await supabase
          .from("case_studies")
          .select("slug,updated_at")
          .eq("is_published", true);

        const { count: photoCount } = await supabase
          .from("photos")
          .select("id", { count: "exact", head: true })
          .eq("is_published", true);

        // Case studies defined in code come first; published CMS entries are added once (no duplicates).
        const staticSlugs = new Set(CASE_STUDY_PAGES.map((c) => c.slug));
        const urls = [
          ...STATIC_PATHS.map((p) => ({ loc: p, lastmod: undefined as string | undefined })),
          ...(photoCount ? [{ loc: "/photos", lastmod: undefined as string | undefined }] : []),
          ...CASE_STUDY_PAGES.map((c) => ({ loc: `/work/${c.slug}`, lastmod: undefined })),
          ...(data ?? [])
            .filter((r) => !staticSlugs.has(r.slug))
            .map((r) => ({ loc: `/work/${r.slug}`, lastmod: r.updated_at })),
        ];

        const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) =>
      `  <url><loc>${origin}${u.loc}</loc>${u.lastmod ? `<lastmod>${u.lastmod.slice(0, 10)}</lastmod>` : ""}</url>`,
  )
  .join("\n")}
</urlset>`;
        return new Response(body, {
          headers: {
            "content-type": "application/xml; charset=utf-8",
            "cache-control": "public, max-age=3600",
          },
        });
      },
    },
  },
});
