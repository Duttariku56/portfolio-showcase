import type { CaseStudyFormState } from "@/components/case-study/admin/caseStudyFormPersistence";
import {
  caseStudyRowToDocument,
  type CaseStudyDocumentData,
} from "@/components/case-study/CaseStudyDocument";

export function formStateToDocument(
  f: CaseStudyFormState,
  categoryLabel = "",
): CaseStudyDocumentData {
  const year = f.year.trim() ? Number.parseInt(f.year, 10) : null;

  return caseStudyRowToDocument(
    {
      title: f.title,
      slug: f.slug,
      tagline: f.tagline || null,
      client: f.client || null,
      role: f.role || null,
      year: Number.isFinite(year) ? year : null,
      duration: f.duration || null,
      team: f.team || null,
      tools: f.tools
        .split(",")
        .map((tool) => tool.trim())
        .filter(Boolean),
      tags: f.tags
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
      project_type: f.project_type || null,
      industry: f.industry || null,
      cover_image_url: f.cover_image_url || null,
      hero_image_url: f.hero_image_url || null,
      external_link: f.external_link || null,
      hidden_fields: f.hidden_fields,
      content_sections: f.content_sections,
      body_html: f.body_html,
    },
    categoryLabel,
  );
}
