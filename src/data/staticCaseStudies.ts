import type { WorkFeatureProject } from "@/components/work/WorkFeatureRow";

/** Case studies defined in code. The real entries are private and are not part of this copy. */
export const CASE_STUDIES: WorkFeatureProject[] = [];

/** Slugs shown in the featured card on Home and Work, in display order. */
export const FEATURED_CASE_STUDY_SLUGS: string[] = [];

/** Order used on Home and the Work page (best work first). Slugs missing here sort last. */
export const DISPLAY_ORDER: string[] = [];

export const ORDERED_CASE_STUDIES = [...CASE_STUDIES].sort(
  (a, b) => DISPLAY_ORDER.indexOf(a.slug) - DISPLAY_ORDER.indexOf(b.slug),
);

/** "Client: Project title" -> short title + "client" prefix, for cards. */
export function splitTitle(title: string): { short: string; prefix: string } {
  const i = title.indexOf(": ");
  return i === -1
    ? { short: title, prefix: "" }
    : { short: title.slice(i + 2), prefix: title.slice(0, i) };
}

export const FEATURED_CASE_STUDIES = FEATURED_CASE_STUDY_SLUGS.map((slug) =>
  CASE_STUDIES.find((p) => p.slug === slug),
).filter((p): p is WorkFeatureProject => Boolean(p));
