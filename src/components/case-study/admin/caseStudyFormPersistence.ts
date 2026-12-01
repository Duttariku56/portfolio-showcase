import type { Json, TablesInsert } from "@/integrations/supabase/types";
import { slugifyTitle } from "@/components/case-study/admin/caseStudyWizard";

export type HeaderFieldKey =
  | "title"
  | "tagline"
  | "client"
  | "role"
  | "year"
  | "duration"
  | "team"
  | "tools"
  | "tags"
  | "category_id"
  | "project_type"
  | "industry";

export interface CaseStudyFormState {
  slug: string;
  title: string;
  tagline: string;
  client: string;
  role: string;
  year: string;
  duration: string;
  team: string;
  tools: string;
  tags: string;
  cover_image_url: string;
  hero_image_url: string;
  external_link: string;
  category_id: string;
  project_type: string;
  industry: string;
  hidden_fields: HeaderFieldKey[];
  content_sections: import("@/components/case-study/blocks/blockTypes").Block[];
  body_html: string;
  is_published: boolean;
  is_featured: boolean;
  display_order: string;
}

export function draftSlug() {
  return `draft-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

export function hasCaseStudyTitle(f: Pick<CaseStudyFormState, "title"> | { title: string }) {
  return f.title.trim().length > 0;
}

export function formSnapshot(f: CaseStudyFormState) {
  return JSON.stringify(f);
}

export function buildCaseStudyPayload(
  f: CaseStudyFormState,
  options?: { publish?: boolean },
): TablesInsert<"case_studies"> {
  const title = f.title.trim();
  const slug = f.slug.trim() || slugifyTitle(title) || draftSlug();
  const publish = options?.publish ?? f.is_published;

  const payload: TablesInsert<"case_studies"> = {
    slug,
    title,
    tagline: f.tagline || null,
    client: f.client || null,
    role: f.role || null,
    year: f.year ? parseInt(f.year, 10) : null,
    duration: f.duration || null,
    team: f.team || null,
    tools: f.tools
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
    tags: f.tags
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
    cover_image_url: f.cover_image_url || null,
    hero_image_url: f.hero_image_url || null,
    external_link: f.external_link || null,
    category_id: f.category_id || null,
    project_type: f.project_type || null,
    hidden_fields: f.hidden_fields,
    is_published: publish,
    is_featured: f.is_featured,
    display_order: parseInt(f.display_order, 10) || 0,
  };

  payload.content_sections = f.content_sections as unknown as Json;
  payload.body_html = f.body_html || null;

  return payload;
}
