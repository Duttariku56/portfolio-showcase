import { Link } from "@tanstack/react-router";
import { AdminCardActionLink } from "@/components/admin/AdminContentCard";
import { WorkLibraryEditLink } from "@/components/admin/work/WorkLibraryEditLink";
import { WORK_EDIT_ROUTE } from "@/components/admin/work/workLibraryNav";
import { adminCard } from "@/components/admin/adminStyles";
import { WorkPublishToggle } from "@/components/admin/work/WorkPublishToggle";
import { formatEditedAgo } from "@/components/admin/work/workLibraryUtils";
import type { WorkEntryMeta, WorkEntryNeighbor } from "@/components/admin/useWorkEntryDocument";
import type { CaseStudyDocumentData } from "@/components/case-study/CaseStudyDocument";
import { SECTION_TYPE_LABELS, type ContentSection } from "@/components/case-study/contentSections";
import { cn } from "@/lib/utils";
import {
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  ImageIcon,
  Pencil,
  Sparkles,
} from "lucide-react";
import { useState } from "react";

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function sectionSummary(sections: ContentSection[]) {
  const visible = sections.filter((s) => !s.is_hidden);
  const counts = new Map<string, number>();
  for (const section of visible) {
    counts.set(section.type, (counts.get(section.type) ?? 0) + 1);
  }
  return [...counts.entries()].map(([type, count]) => ({
    label: SECTION_TYPE_LABELS[type as keyof typeof SECTION_TYPE_LABELS] ?? type,
    count,
  }));
}

export function WorkEntryDetailSidebar({
  id,
  document,
  meta,
  contentSections,
  isPublished,
  isFeatured,
  slug,
  neighbors,
  publishBusy,
  onTogglePublished,
}: {
  id: string;
  document: CaseStudyDocumentData;
  meta: WorkEntryMeta;
  contentSections: ContentSection[];
  isPublished: boolean;
  isFeatured: boolean;
  slug: string;
  neighbors: { prev: WorkEntryNeighbor | null; next: WorkEntryNeighbor | null };
  publishBusy?: boolean;
  onTogglePublished: (published: boolean) => void;
}) {
  const [copied, setCopied] = useState(false);
  const sections = sectionSummary(contentSections);
  const cover = document.cover_image_url || document.hero_image_url;
  const hasContent = meta.sectionCount > 0;

  async function copySlug() {
    try {
      await navigator.clipboard.writeText(slug);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable */
    }
  }

  return (
    <aside className="space-y-4 lg:sticky lg:top-[7.5rem] lg:self-start">
      <div className={cn(adminCard, "overflow-hidden")}>
        <div className="aspect-[16/10] bg-[var(--admin-border-soft)]">
          {cover ? (
            <img src={cover} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center text-[var(--admin-text-faint)]">
              <ImageIcon size={28} />
            </div>
          )}
        </div>
        <div className="space-y-3 p-4">
          <div className="flex flex-wrap items-center gap-2">
            <WorkPublishToggle
              published={isPublished}
              disabled={publishBusy}
              onChange={onTogglePublished}
            />
            {isFeatured && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-2xs font-medium uppercase tracking-wide text-amber-700">
                <Sparkles size={10} />
                Featured
              </span>
            )}
          </div>
          <p className="text-sm font-semibold leading-snug text-[var(--admin-text)]">
            {document.title}
          </p>
          {document.tagline && (
            <p className="text-xs leading-relaxed text-[var(--admin-text-muted)]">
              {document.tagline}
            </p>
          )}
          <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-[var(--admin-text-faint)]">
            {document.categoryLabel && <span>{document.categoryLabel}</span>}
            {document.year && <span>{document.year}</span>}
            {document.project_type && <span>{document.project_type}</span>}
          </div>
        </div>
      </div>

      <div className={cn(adminCard, "space-y-3 p-4")}>
        <p className="text-xs font-medium uppercase tracking-wide text-[var(--admin-text-faint)]">
          Actions
        </p>
        <div className="flex flex-col gap-2">
          <WorkLibraryEditLink id={id}>
            <Pencil size={14} />
            Edit entry
          </WorkLibraryEditLink>
          {isPublished && slug ? (
            <a
              href={`/work/${slug}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg border border-[var(--admin-border)] bg-white px-3 py-2 text-sm font-medium text-[var(--admin-text)] transition hover:bg-[var(--admin-bg)]"
            >
              <ExternalLink size={14} />
              View on site
            </a>
          ) : (
            <p className="rounded-lg bg-[var(--admin-bg)] px-3 py-2 text-xs text-[var(--admin-text-muted)]">
              Publish this entry to preview it on your live site.
            </p>
          )}
        </div>
      </div>

      <div className={cn(adminCard, "space-y-4 p-4")}>
        <p className="text-xs font-medium uppercase tracking-wide text-[var(--admin-text-faint)]">
          Listing
        </p>
        <div className="grid grid-cols-2 gap-3 text-sm">
          <div>
            <p className="text-xs text-[var(--admin-text-faint)]">Display order</p>
            <p className="font-medium text-[var(--admin-text)]">#{meta.display_order}</p>
          </div>
          <div>
            <p className="text-xs text-[var(--admin-text-faint)]">Last edited</p>
            <p className="font-medium text-[var(--admin-text)]">
              {formatEditedAgo(meta.updated_at)}
            </p>
          </div>
          <div>
            <p className="text-xs text-[var(--admin-text-faint)]">Created</p>
            <p className="font-medium text-[var(--admin-text)]">{formatDate(meta.created_at)}</p>
          </div>
          <div>
            <p className="text-xs text-[var(--admin-text-faint)]">URL slug</p>
            <button
              type="button"
              onClick={copySlug}
              className="group flex items-center gap-1 font-medium text-[var(--admin-primary)] hover:underline"
            >
              /{slug}
              <Copy size={12} className="opacity-0 transition group-hover:opacity-100" />
            </button>
            {copied && <p className="text-2xs text-[var(--admin-text-faint)]">Copied</p>}
          </div>
        </div>
      </div>

      <div className={cn(adminCard, "space-y-3 p-4")}>
        <p className="text-xs font-medium uppercase tracking-wide text-[var(--admin-text-faint)]">
          Content
        </p>
        {!hasContent ? (
          <div className="space-y-3">
            <p className="text-sm text-[var(--admin-text-muted)]">No content added yet.</p>
            <AdminCardActionLink
              to={WORK_EDIT_ROUTE}
              params={{ id }}
              className="h-auto border-0 bg-transparent p-0 text-sm font-medium text-[var(--admin-primary)] shadow-none hover:bg-transparent hover:text-[var(--admin-primary-hover)] hover:underline"
            >
              Add content in editor →
            </AdminCardActionLink>
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            {meta.sectionCount > 0 ? (
              sections.map((item) => (
                <span
                  key={item.label}
                  className="rounded-md bg-[var(--admin-primary-soft)] px-2.5 py-1 text-xs font-medium text-[var(--admin-primary)]"
                >
                  {item.count}× {item.label}
                </span>
              ))
            ) : (
              <span className="rounded-md bg-[var(--admin-border-soft)] px-2.5 py-1 text-xs text-[var(--admin-text-muted)]">
                Legacy layout
              </span>
            )}
            {meta.hasLegacyContent && (
              <span className="rounded-md bg-[var(--admin-border-soft)] px-2.5 py-1 text-xs text-[var(--admin-text-muted)]">
                Legacy fields
              </span>
            )}
            {meta.hasGallery && (
              <span className="rounded-md bg-[var(--admin-border-soft)] px-2.5 py-1 text-xs text-[var(--admin-text-muted)]">
                Gallery
              </span>
            )}
            {meta.hasCover && (
              <span className="rounded-md bg-[var(--admin-border-soft)] px-2.5 py-1 text-xs text-[var(--admin-text-muted)]">
                Cover image
              </span>
            )}
          </div>
        )}
      </div>

      {document.external_link && (
        <a
          href={document.external_link}
          target="_blank"
          rel="noreferrer"
          className={cn(
            adminCard,
            "flex items-center gap-2 p-4 text-sm font-medium text-[var(--admin-primary)] transition hover:bg-[var(--admin-bg)]",
          )}
        >
          <ExternalLink size={14} />
          External project link
        </a>
      )}

      {(neighbors.prev || neighbors.next) && (
        <div className={cn(adminCard, "divide-y divide-[var(--admin-border)]")}>
          {neighbors.prev && (
            <Link
              to="/admin/work/$id"
              params={{ id: neighbors.prev.id }}
              className="flex items-center gap-2 p-3 text-sm transition hover:bg-[var(--admin-bg)]"
            >
              <ChevronLeft size={16} className="shrink-0 text-[var(--admin-text-faint)]" />
              <div className="min-w-0">
                <p className="text-2xs uppercase tracking-wide text-[var(--admin-text-faint)]">
                  Previous
                </p>
                <p className="truncate font-medium text-[var(--admin-text)]">
                  {neighbors.prev.title}
                </p>
              </div>
            </Link>
          )}
          {neighbors.next && (
            <Link
              to="/admin/work/$id"
              params={{ id: neighbors.next.id }}
              className="flex items-center gap-2 p-3 text-sm transition hover:bg-[var(--admin-bg)]"
            >
              <div className="min-w-0 flex-1 text-right">
                <p className="text-2xs uppercase tracking-wide text-[var(--admin-text-faint)]">
                  Next
                </p>
                <p className="truncate font-medium text-[var(--admin-text)]">
                  {neighbors.next.title}
                </p>
              </div>
              <ChevronRight size={16} className="shrink-0 text-[var(--admin-text-faint)]" />
            </Link>
          )}
        </div>
      )}
    </aside>
  );
}
