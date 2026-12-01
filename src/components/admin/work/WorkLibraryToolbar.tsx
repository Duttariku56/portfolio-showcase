import type { WorkFilter, WorkSort, WorkView } from "@/components/admin/work/workLibraryUtils";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { LayoutGrid, List, Search } from "lucide-react";

const FILTERS: { id: WorkFilter; label: string }[] = [
  { id: "all", label: "All" },
  { id: "published", label: "Published" },
  { id: "draft", label: "Drafts" },
  { id: "featured", label: "Featured" },
];

const SORTS: { id: WorkSort; label: string }[] = [
  { id: "order", label: "Display order" },
  { id: "recent", label: "Recently edited" },
  { id: "title", label: "Title A–Z" },
];

export function WorkLibraryTabs({
  active,
  counts,
  onChange,
}: {
  active: WorkFilter;
  counts: Record<WorkFilter, number>;
  onChange: (filter: WorkFilter) => void;
}) {
  return (
    <div className="flex flex-wrap gap-1 border-b border-[var(--admin-border)]">
      {FILTERS.map((tab) => (
        <button
          key={tab.id}
          type="button"
          onClick={() => onChange(tab.id)}
          className={cn(
            "-mb-px flex items-center gap-2 border-b-2 px-4 py-3 text-sm font-medium transition",
            active === tab.id
              ? "border-[var(--admin-primary)] text-[var(--admin-primary)]"
              : "border-transparent text-[var(--admin-text-muted)] hover:text-[var(--admin-text)]",
          )}
        >
          {tab.label}
          <span
            className={cn(
              "rounded-full px-2 py-0.5 text-xs tabular-nums",
              active === tab.id
                ? "bg-[var(--admin-primary-soft)] text-[var(--admin-primary)]"
                : "bg-[var(--admin-border-soft)] text-[var(--admin-text-faint)]",
            )}
          >
            {counts[tab.id]}
          </span>
        </button>
      ))}
    </div>
  );
}

export function WorkLibraryToolbar({
  query,
  onQueryChange,
  sort,
  onSortChange,
  view,
  onViewChange,
  resultCount,
}: {
  query: string;
  onQueryChange: (value: string) => void;
  sort: WorkSort;
  onSortChange: (sort: WorkSort) => void;
  view: WorkView;
  onViewChange: (view: WorkView) => void;
  resultCount: number;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="relative max-w-md flex-1">
        <Search
          size={16}
          className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[var(--admin-text-faint)]"
        />
        <Input
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Search by title, slug, or category…"
          className="h-10 rounded-xl border-[var(--admin-border)] bg-white pl-9 shadow-sm"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <p className="text-xs text-[var(--admin-text-faint)]">
          {resultCount} {resultCount === 1 ? "entry" : "entries"}
        </p>

        <select
          value={sort}
          onChange={(e) => onSortChange(e.target.value as WorkSort)}
          className="h-10 rounded-xl border border-[var(--admin-border)] bg-white px-3 text-sm text-[var(--admin-text-secondary)] shadow-sm"
        >
          {SORTS.map((option) => (
            <option key={option.id} value={option.id}>
              {option.label}
            </option>
          ))}
        </select>

        <div className="flex rounded-xl border border-[var(--admin-border)] bg-white p-1 shadow-sm">
          <button
            type="button"
            onClick={() => onViewChange("list")}
            className={cn(
              "flex h-8 w-8 items-center justify-center rounded-lg transition",
              view === "list"
                ? "bg-[var(--admin-primary-soft)] text-[var(--admin-primary)]"
                : "text-[var(--admin-text-faint)] hover:text-[var(--admin-text)]",
            )}
            aria-label="List view"
          >
            <List size={16} />
          </button>
          <button
            type="button"
            onClick={() => onViewChange("grid")}
            className={cn(
              "flex h-8 w-8 items-center justify-center rounded-lg transition",
              view === "grid"
                ? "bg-[var(--admin-primary-soft)] text-[var(--admin-primary)]"
                : "text-[var(--admin-text-faint)] hover:text-[var(--admin-text)]",
            )}
            aria-label="Grid view"
          >
            <LayoutGrid size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
