import { Link } from "@tanstack/react-router";
import { WorkLibraryEditLink } from "@/components/admin/work/WorkLibraryEditLink";
import { CaseStudyDocument } from "@/components/case-study/CaseStudyDocument";
import { useWorkEntryDocument } from "@/components/admin/useWorkEntryDocument";
import { WorkEntryDetailSidebar } from "@/components/admin/work/WorkEntryDetailSidebar";
import { adminCard } from "@/components/admin/adminStyles";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ArrowLeft, ChevronLeft, ChevronRight, ExternalLink, Eye, Pencil, X } from "lucide-react";

function DetailSkeleton() {
  return (
    <div className="mx-auto max-w-[1280px] px-4 py-6 md:px-8">
      <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
        <div className={cn(adminCard, "overflow-hidden")}>
          <div className="h-48 animate-pulse bg-[var(--admin-border-soft)] md:h-64" />
          <div className="space-y-4 p-6 md:p-10">
            <div className="h-8 w-2/3 animate-pulse rounded bg-[var(--admin-border-soft)]" />
            <div className="h-4 w-1/2 animate-pulse rounded bg-[var(--admin-border-soft)]" />
            <div className="space-y-2 pt-4">
              <div className="h-3 w-full animate-pulse rounded bg-[var(--admin-border-soft)]" />
              <div className="h-3 w-full animate-pulse rounded bg-[var(--admin-border-soft)]" />
              <div className="h-3 w-4/5 animate-pulse rounded bg-[var(--admin-border-soft)]" />
            </div>
          </div>
        </div>
        <div className="space-y-4">
          <div className={cn(adminCard, "h-48 animate-pulse bg-[var(--admin-border-soft)]")} />
          <div className={cn(adminCard, "h-32 animate-pulse bg-[var(--admin-border-soft)]")} />
          <div className={cn(adminCard, "h-40 animate-pulse bg-[var(--admin-border-soft)]")} />
        </div>
      </div>
    </div>
  );
}

export function WorkEntryDetailPage({ id }: { id: string }) {
  const {
    loading,
    error,
    document,
    isPublished,
    isFeatured,
    slug,
    meta,
    contentSections,
    neighbors,
    publishBusy,
    setPublished,
  } = useWorkEntryDocument(id);

  return (
    <div className="relative -mx-4 -mt-6 min-h-[calc(100vh-4rem)] bg-[var(--admin-bg)] md:-mx-8 md:-mt-8">
      <header className="sticky top-0 z-20 border-b border-[var(--admin-border)] bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-center gap-3 px-4 py-3 md:px-8">
          <Link
            to="/admin/work"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--admin-text-muted)] transition hover:text-[var(--admin-text)]"
          >
            <ArrowLeft size={16} />
            Work
          </Link>

          {!loading && document && (
            <>
              <span className="hidden text-[#d1d5db] sm:inline">/</span>
              <p className="hidden min-w-0 max-w-[240px] truncate text-sm font-medium text-[var(--admin-text)] sm:block md:max-w-[360px]">
                {document.title}
              </p>
              <span className="rounded-full bg-[var(--admin-border-soft)] px-2.5 py-1 text-2xs font-medium uppercase tracking-wide text-[var(--admin-text-muted)]">
                Preview
              </span>
            </>
          )}

          <div className="ml-auto flex items-center gap-2">
            {neighbors.prev && (
              <Button
                asChild
                variant="outline"
                size="sm"
                className="hidden rounded-lg sm:inline-flex"
              >
                <Link to="/admin/work/$id" params={{ id: neighbors.prev.id }}>
                  <ChevronLeft size={14} />
                  <span className="max-w-[100px] truncate">{neighbors.prev.title}</span>
                </Link>
              </Button>
            )}
            {neighbors.next && (
              <Button
                asChild
                variant="outline"
                size="sm"
                className="hidden rounded-lg sm:inline-flex"
              >
                <Link to="/admin/work/$id" params={{ id: neighbors.next.id }}>
                  <span className="max-w-[100px] truncate">{neighbors.next.title}</span>
                  <ChevronRight size={14} />
                </Link>
              </Button>
            )}

            <WorkLibraryEditLink
              id={id}
              className="flex-none border-transparent bg-[var(--admin-primary)] text-white hover:bg-[var(--admin-primary-hover)] hover:text-white"
            >
              <Pencil size={14} />
              Edit
            </WorkLibraryEditLink>
            {isPublished && slug && (
              <Button
                asChild
                size="sm"
                variant="outline"
                className="hidden rounded-lg sm:inline-flex"
              >
                <a href={`/work/${slug}`} target="_blank" rel="noreferrer">
                  <ExternalLink size={14} />
                  View on site
                </a>
              </Button>
            )}
            <Link
              to="/admin/work"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--admin-border)] text-[var(--admin-text-muted)] transition hover:bg-[var(--admin-bg)] hover:text-[var(--admin-text)]"
              aria-label="Close"
            >
              <X size={18} />
            </Link>
          </div>
        </div>
      </header>

      {!loading && document && !isPublished && (
        <div className="border-b border-amber-200/80 bg-amber-50">
          <div className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-3 px-4 py-3 md:px-8">
            <div className="flex items-center gap-2 text-sm text-amber-900">
              <Eye size={16} className="shrink-0" />
              <span>
                Draft preview - only you can see this. Publish to make it live at{" "}
                <span className="font-medium">/work/{slug}</span>.
              </span>
            </div>
            <WorkLibraryEditLink id={id} className="flex-none">
              Review & publish
            </WorkLibraryEditLink>
          </div>
        </div>
      )}

      {loading ? (
        <DetailSkeleton />
      ) : error ? (
        <div className="flex min-h-[50vh] flex-col items-center justify-center gap-4 px-6 text-center">
          <p className="text-sm text-destructive">{error}</p>
          <Button asChild variant="outline" className="rounded-lg">
            <Link to="/admin/work">Back to work</Link>
          </Button>
        </div>
      ) : document && meta ? (
        <div className="px-4 py-6 md:px-8">
          <div className="mb-4 flex items-center gap-2 lg:hidden">
            {isFeatured && (
              <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-700">
                Featured
              </span>
            )}
          </div>

          <div className="mx-auto max-w-[1480px]">
            <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_300px]">
              <div className={cn(adminCard, "overflow-hidden")}>
                <div className="border-b border-[var(--admin-border)] bg-[var(--admin-bg)] px-4 py-2">
                  <p className="text-xs font-medium text-[var(--admin-text-faint)]">
                    How visitors will see this project
                  </p>
                </div>
                <CaseStudyDocument data={document} variant="page" />
              </div>
              <WorkEntryDetailSidebar
                id={id}
                document={document}
                meta={meta}
                contentSections={contentSections}
                isPublished={isPublished}
                isFeatured={isFeatured}
                slug={slug}
                neighbors={neighbors}
                publishBusy={publishBusy}
                onTogglePublished={setPublished}
              />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
