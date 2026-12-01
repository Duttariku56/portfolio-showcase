import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { WorkLibraryBulkBar } from "@/components/admin/work/WorkLibraryBulkBar";
import {
  WorkLibraryBulkConfirmDialog,
  type BulkAction,
} from "@/components/admin/work/WorkLibraryBulkConfirmDialog";
import { WorkLibraryGridCard } from "@/components/admin/work/WorkLibraryGridCard";
import { WorkLibraryRow } from "@/components/admin/work/WorkLibraryRow";
import { WorkLibraryStats } from "@/components/admin/work/WorkLibraryStats";
import { WorkLibraryTabs, WorkLibraryToolbar } from "@/components/admin/work/WorkLibraryToolbar";
import {
  filterWorkEntries,
  sortWorkEntries,
  type WorkEntry,
  type WorkFilter,
  type WorkSort,
  type WorkView,
} from "@/components/admin/work/workLibraryUtils";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Briefcase, FolderOpen, Plus } from "lucide-react";

export const Route = createFileRoute("/admin/work/")({
  component: WorkLibraryPage,
});

const EMPTY_MESSAGES: Record<WorkFilter, string> = {
  all: "No work entries yet. Create your first project to populate your portfolio.",
  published: "No published projects. Publish a draft to make it visible on your site.",
  draft: "No drafts right now. All your projects are published.",
  featured: "No featured projects. Mark an entry as featured in the editor.",
};

function WorkLibraryPage() {
  const [rows, setRows] = useState<WorkEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<WorkFilter>("all");
  const [sort, setSort] = useState<WorkSort>("order");
  const [view, setView] = useState<WorkView>("list");
  const [query, setQuery] = useState("");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [bulkAction, setBulkAction] = useState<BulkAction | null>(null);
  const [bulkBusy, setBulkBusy] = useState(false);

  async function load() {
    setLoading(true);

    const [studies, categories] = await Promise.all([
      supabase
        .from("case_studies")
        .select(
          "id,slug,title,is_published,is_featured,year,display_order,updated_at,cover_image_url,category_id",
        )
        .order("display_order", { ascending: true }),
      supabase.from("work_categories").select("id,label"),
    ]);

    const categoryMap = new Map((categories.data ?? []).map((c) => [c.id, c.label]));

    setRows(
      (studies.data ?? [])
        .filter((row) => row.title.trim().length > 0)
        .map((row) => ({
          ...row,
          categoryLabel: row.category_id ? (categoryMap.get(row.category_id) ?? "") : "",
        })),
    );
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  useEffect(() => {
    setSelectedIds(new Set());
  }, [filter, query]);

  const counts = useMemo(
    () => ({
      all: rows.length,
      published: rows.filter((r) => r.is_published).length,
      draft: rows.filter((r) => !r.is_published).length,
      featured: rows.filter((r) => r.is_featured).length,
    }),
    [rows],
  );

  const visible = useMemo(
    () => sortWorkEntries(filterWorkEntries(rows, filter, query), sort),
    [rows, filter, query, sort],
  );

  const selectedEntries = useMemo(
    () => rows.filter((row) => selectedIds.has(row.id)),
    [rows, selectedIds],
  );

  const allVisibleSelected =
    visible.length > 0 && visible.every((entry) => selectedIds.has(entry.id));

  function toggleSelect(id: string, checked: boolean) {
    setSelectedIds((current) => {
      const next = new Set(current);
      if (checked) next.add(id);
      else next.delete(id);
      return next;
    });
  }

  function selectAllVisible() {
    setSelectedIds(new Set(visible.map((entry) => entry.id)));
  }

  function clearSelection() {
    setSelectedIds(new Set());
  }

  async function togglePublished(id: string, published: boolean) {
    const entry = rows.find((row) => row.id === id);
    const title = entry?.title ?? "Entry";

    if (published && !entry?.title.trim()) {
      toast.error("Add a project title before publishing");
      return;
    }

    setRows((current) =>
      current.map((row) => (row.id === id ? { ...row, is_published: published } : row)),
    );

    const { error } = await supabase
      .from("case_studies")
      .update({ is_published: published })
      .eq("id", id);

    if (error) {
      setRows((current) =>
        current.map((row) => (row.id === id ? { ...row, is_published: !published } : row)),
      );
      toast.error(error.message);
      return;
    }

    toast.success(published ? `"${title}" published` : `"${title}" moved to drafts`);
  }

  async function confirmBulkAction() {
    if (!bulkAction || selectedEntries.length === 0) return;

    const ids = selectedEntries.map((entry) => entry.id);
    setBulkBusy(true);

    if (bulkAction === "delete") {
      const { error } = await supabase.from("case_studies").delete().in("id", ids);
      setBulkBusy(false);

      if (error) {
        toast.error(error.message);
        return;
      }

      setRows((current) => current.filter((row) => !ids.includes(row.id)));
      toast.success(
        ids.length === 1
          ? `"${selectedEntries[0].title}" deleted`
          : `${ids.length} entries deleted`,
      );
    } else {
      const publishable = selectedEntries.filter((entry) => entry.title.trim().length > 0);
      if (publishable.length === 0) {
        setBulkBusy(false);
        toast.error("Selected entries need a title before publishing");
        return;
      }

      const publishIds = publishable.map((entry) => entry.id);
      const { error } = await supabase
        .from("case_studies")
        .update({ is_published: true })
        .in("id", publishIds);
      setBulkBusy(false);

      if (error) {
        toast.error(error.message);
        return;
      }

      setRows((current) =>
        current.map((row) => (publishIds.includes(row.id) ? { ...row, is_published: true } : row)),
      );
      toast.success(
        publishIds.length === 1
          ? `"${publishable[0].title}" published`
          : `${publishIds.length} entries published`,
      );
    }

    clearSelection();
    setBulkAction(null);
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Work library"
        description="Toggle publish status on each entry, or select multiple to publish or delete in bulk."
        actions={
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline" className="rounded-xl border-[var(--admin-border)]">
              <Link to="/admin/work-categories">
                <FolderOpen size={16} />
                Categories
              </Link>
            </Button>
            <Button
              asChild
              className="rounded-xl bg-[var(--admin-primary)] hover:bg-[var(--admin-primary-hover)]"
            >
              <Link to="/admin/case-study/new">
                <Plus size={16} />
                New entry
              </Link>
            </Button>
          </div>
        }
      />

      <WorkLibraryStats
        total={counts.all}
        published={counts.published}
        drafts={counts.draft}
        featured={counts.featured}
        loading={loading}
      />

      <div className="space-y-4 rounded-2xl border border-[var(--admin-border)] bg-white p-4 shadow-sm shadow-gray-200/40 sm:p-5">
        <WorkLibraryTabs active={filter} counts={counts} onChange={setFilter} />

        <WorkLibraryToolbar
          query={query}
          onQueryChange={setQuery}
          sort={sort}
          onSortChange={setSort}
          view={view}
          onViewChange={setView}
          resultCount={visible.length}
        />

        <WorkLibraryBulkBar
          selectedCount={selectedIds.size}
          totalVisible={visible.length}
          allVisibleSelected={allVisibleSelected}
          onSelectAll={selectAllVisible}
          onClear={clearSelection}
          onPublish={() => setBulkAction("publish")}
          onDelete={() => setBulkAction("delete")}
          busy={bulkBusy}
        />

        {loading ? (
          <div className="space-y-3 py-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-20 animate-pulse rounded-xl bg-[var(--admin-border-soft)]"
              />
            ))}
          </div>
        ) : visible.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-14 text-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--admin-border-soft)] text-[var(--admin-text-faint)]">
              <Briefcase size={24} />
            </div>
            <p className="mt-4 max-w-sm text-sm text-[var(--admin-text-muted)]">
              {query.trim()
                ? `No entries match "${query.trim()}". Try a different search.`
                : EMPTY_MESSAGES[filter]}
            </p>
            {!query.trim() && filter !== "published" && (
              <Button
                asChild
                className="mt-5 rounded-full bg-[var(--admin-primary)] px-6 hover:bg-[var(--admin-primary-hover)]"
              >
                <Link to="/admin/case-study/new">
                  <Plus size={16} />
                  Create work entry
                </Link>
              </Button>
            )}
          </div>
        ) : view === "list" ? (
          <div className="space-y-3">
            {visible.map((entry) => (
              <WorkLibraryRow
                key={entry.id}
                entry={entry}
                selected={selectedIds.has(entry.id)}
                onToggleSelect={toggleSelect}
                onTogglePublished={togglePublished}
              />
            ))}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {visible.map((entry) => (
              <WorkLibraryGridCard
                key={entry.id}
                entry={entry}
                selected={selectedIds.has(entry.id)}
                onToggleSelect={toggleSelect}
                onTogglePublished={togglePublished}
              />
            ))}
          </div>
        )}
      </div>

      <WorkLibraryBulkConfirmDialog
        action={bulkAction}
        entries={selectedEntries}
        open={bulkAction !== null}
        busy={bulkBusy}
        onOpenChange={(open) => {
          if (!open && !bulkBusy) setBulkAction(null);
        }}
        onConfirm={confirmBulkAction}
      />
    </div>
  );
}
