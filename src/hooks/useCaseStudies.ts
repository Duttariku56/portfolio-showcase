import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { WorkFeatureProject } from "@/components/work/WorkFeatureRow";
import { DISPLAY_ORDER, ORDERED_CASE_STUDIES } from "@/data/staticCaseStudies";

/**
 * Every case study shown on Home and Work: the old static HTML ones plus the published
 * CMS entries. If a CMS entry has the same slug as a static one, the CMS entry wins and
 * the static page is no longer linked. Static-only ones keep their place until migrated.
 */
export function useCaseStudies(): WorkFeatureProject[] {
  const { data: cms = [] } = useQuery({
    queryKey: ["case-studies-published"],
    queryFn: async (): Promise<WorkFeatureProject[]> => {
      const { data, error } = await supabase
        .from("case_studies")
        .select(
          "id,slug,title,tagline,client,role,year,project_type,cover_image_url,category_id,display_order",
        )
        .eq("is_published", true)
        .order("display_order", { ascending: true });
      if (error) throw error;
      return (data ?? []).map((r) => ({ ...r }));
    },
    staleTime: 60_000,
  });

  const cmsBySlug = new Map(cms.map((c) => [c.slug, c]));
  const merged = ORDERED_CASE_STUDIES.map((s) => {
    const c = cmsBySlug.get(s.slug);
    // Keep the Home headline from the static data; everything else comes from the CMS.
    return c ? { ...c, headline: s.headline } : s;
  });
  const staticSlugs = new Set(ORDERED_CASE_STUDIES.map((s) => s.slug));
  const added = cms.filter((c) => !staticSlugs.has(c.slug));
  // Slugs in DISPLAY_ORDER keep their position; brand-new CMS entries go last.
  return [...merged, ...added].sort((a, b) => rank(a.slug) - rank(b.slug));
}

function rank(slug: string) {
  const i = DISPLAY_ORDER.indexOf(slug);
  return i === -1 ? DISPLAY_ORDER.length : i;
}
