import { Link } from "@tanstack/react-router";
import "@/styles/case-study.css";
import { BlockList } from "@/components/case-study/blocks/BlockList";
import { parseBlocks, type Block } from "@/components/case-study/blocks/blockTypes";
import { normalizeEmDashText } from "@/components/case-study/contentSections";
import { cn } from "@/lib/utils";

/** "Client: Project title" -> "Project title" (the client is shown in the breadcrumb). */
function shortTitle(title: string) {
  const i = title.indexOf(": ");
  return i === -1 ? title : title.slice(i + 2);
}

export interface CaseStudyDocumentData {
  title: string;
  slug: string;
  tagline: string;
  client: string;
  role: string;
  year: string;
  duration: string;
  team: string;
  tools: string[];
  tags: string[];
  project_type: string;
  industry: string;
  categoryLabel?: string;
  cover_image_url: string;
  hero_image_url: string;
  external_link: string;
  hidden_fields: string[];
  content_sections: Block[];
  body_html: string;
}

export function caseStudyRowToDocument(
  data: {
    title: string;
    slug: string;
    tagline: string | null;
    client: string | null;
    role: string | null;
    year: number | null;
    duration: string | null;
    team: string | null;
    tools: string[] | null;
    tags: string[] | null;
    project_type: string | null;
    industry?: string | null;
    cover_image_url: string | null;
    hero_image_url: string | null;
    external_link: string | null;
    hidden_fields: string[] | null;
    content_sections: unknown;
    body_html?: string | null;
  },
  categoryLabel = "",
): CaseStudyDocumentData {
  const sections = parseBlocks(data.content_sections);

  return {
    title: normalizeEmDashText(data.title),
    slug: data.slug,
    tagline: normalizeEmDashText(data.tagline ?? ""),
    client: data.client ?? "",
    role: data.role ?? "",
    year: data.year?.toString() ?? "",
    duration: data.duration ?? "",
    team: data.team ?? "",
    tools: data.tools ?? [],
    tags: data.tags ?? [],
    project_type: data.project_type ?? "",
    industry: data.industry ?? "",
    categoryLabel,
    cover_image_url: data.cover_image_url ?? "",
    hero_image_url: data.hero_image_url ?? "",
    external_link: data.external_link ?? "",
    hidden_fields: (data.hidden_fields ?? []).filter(Boolean),
    content_sections: sections,
    body_html: data.body_html ?? "",
  };
}

/** The case-study page template: breadcrumb, title, summary + details row, hero image, then the
 *  numbered content blocks. The public page and the admin preview use this same component, so what
 *  you see while editing is what visitors see. Missing images show a dashed placeholder. */
export function CaseStudyDocument({
  data,
  variant = "page",
  emptyStateHint,
}: {
  data: CaseStudyDocumentData;
  variant?: "page" | "panel";
  /** Extra line shown under the empty-content message when there are no
   *  blocks yet, e.g. pointing an editor at where to add one. */
  emptyStateHint?: string;
}) {
  const hidden = new Set(data.hidden_fields);
  const meta = [
    ["CLIENT", data.client, "client"],
    ["ROLE", data.role, "role"],
    ["TYPE", data.project_type, "project_type"],
  ].filter(([, value, key]) => value && !hidden.has(key as string));

  return (
    <article className={cn("cs-page", variant === "panel" && "text-md")}>
      <header className="page-hero">
        <p className="page-hero-eyebrow">
          <Link to="/work">Work</Link>
          {data.client ? ` / ${data.client}` : ""}
        </p>
        <h1 className="page-hero-title">{shortTitle(data.title) || "Untitled project"}</h1>
        <div className="page-hero-copy">
          <p>{data.tagline}</p>
          {meta.length > 0 && (
            <dl className="cs-meta">
              {meta.map(([label, value]) => (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
      </header>

      {data.body_html.trim() ? (
        <div
          className="case-study-html-body"
          dangerouslySetInnerHTML={{ __html: data.body_html }}
        />
      ) : data.content_sections.length > 0 ? (
        <div className="cs-body">
          <BlockList blocks={data.content_sections} />
        </div>
      ) : (
        <div className="cs-body">
          <p className="cs-eyebrow">This case study doesn&apos;t have any content yet.</p>
          {emptyStateHint && <p className="cs-eyebrow">{emptyStateHint}</p>}
        </div>
      )}
    </article>
  );
}
