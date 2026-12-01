/**
 * Case-study pages (8-section format) and the Work-page tiles. The real case studies are private and
 * are not part of this copy, so there is one neutral entry that keeps the layout working.
 * `html` in a section is trusted, authored markup rendered inside .cs-main.
 * CMS-only case studies still render from Supabase.
 */
export interface CaseStudySection {
  label: string;
  heading: string;
  html: string;
}
export interface CaseStudyPage {
  slug: string;
  /** Full title, used for SEO. */
  title: string;
  description: string;
  h1: string;
  eyebrow: string;
  tagline: string;
  tint: string;
  meta: [string, string][];
  cover?: { src: string; alt: string; width: number; height: number };
  sections: CaseStudySection[];
  next?: { slug: string; title: string };
}
export interface WorkTile {
  slug: string;
  title: string;
  category: string;
  bg: string | null;
  wide: boolean;
  img?: { src: string; alt: string; width: number; height: number };
}

export const CASE_STUDY_PAGES: CaseStudyPage[] = [
  {
    slug: "private-case-study",
    title: "Case study details are private",
    description: "Case study details are private.",
    h1: "Case study details are private",
    eyebrow: "Case study",
    tagline: "The page layout is here. The project content is not included in this copy.",
    tint: "#eef0f3",
    meta: [],
    sections: [],
  },
];

export const WORK_TILES: WorkTile[] = [
  {
    slug: "private-case-study",
    title: "Case study details are private",
    category: "Case study",
    bg: "#eef0f3",
    wide: true,
  },
];
