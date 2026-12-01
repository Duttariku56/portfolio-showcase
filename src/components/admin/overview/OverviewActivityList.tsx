import { Link } from "@tanstack/react-router";
import { ChevronRight, FileText } from "lucide-react";
import { adminBadgeDraft, adminBadgePublished } from "@/components/admin/adminStyles";
import { cn } from "@/lib/utils";

export type ActivityFilter = "all" | "published" | "draft";

const TABS: { id: ActivityFilter; label: string }[] = [
  { id: "all", label: "All work" },
  { id: "published", label: "Published" },
  { id: "draft", label: "Drafts" },
];

export function OverviewActivityTabs({
  active,
  onChange,
}: {
  active: ActivityFilter;
  onChange: (filter: ActivityFilter) => void;
}) {
  return (
    <div className="flex gap-6 border-b border-[var(--admin-border)]">
      {TABS.map((tab) => (
        <button
          key={tab.id}
          type="button"
          onClick={() => onChange(tab.id)}
          className={cn(
            "-mb-px border-b-2 pb-3 text-sm font-medium transition",
            active === tab.id
              ? "border-[var(--admin-primary)] text-[var(--admin-primary)]"
              : "border-transparent text-[var(--admin-text-muted)] hover:text-[var(--admin-text)]",
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

export interface ActivityItem {
  id: string;
  title: string;
  slug: string;
  updated_at: string;
  is_published: boolean;
}

function formatTimestamp(iso: string) {
  const date = new Date(iso);
  const now = new Date();
  const isToday = date.toDateString() === now.toDateString();
  const time = date.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
  if (isToday) return `Today at ${time}`;
  return date.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
  });
}

export function OverviewActivityRow({ item }: { item: ActivityItem }) {
  return (
    <Link
      to="/admin/work/$id"
      params={{ id: item.id }}
      className="flex items-center gap-4 px-4 py-4 transition hover:bg-[var(--admin-bg)]"
    >
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--admin-border-soft)] text-[var(--admin-text-muted)]">
        <FileText size={18} />
      </div>
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium text-[var(--admin-text)]">{item.title}</p>
        <p className="mt-0.5 text-xs text-[var(--admin-text-faint)]">
          /{item.slug} · {formatTimestamp(item.updated_at)}
        </p>
      </div>
      <span className={cn("shrink-0", item.is_published ? adminBadgePublished : adminBadgeDraft)}>
        {item.is_published ? "Published" : "Draft"}
      </span>
      <ChevronRight size={16} className="shrink-0 text-[#d1d5db]" />
    </Link>
  );
}

export function OverviewActivityList({
  items,
  loading,
  emptyMessage,
  sectionLabel = "Recently updated",
}: {
  items: ActivityItem[];
  loading?: boolean;
  emptyMessage: string;
  sectionLabel?: string;
}) {
  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--admin-border)] bg-white shadow-sm shadow-gray-200/40">
      <p className="border-b border-[var(--admin-border)] px-4 py-3 text-sm font-medium text-[var(--admin-text-muted)]">
        {sectionLabel}
      </p>

      {loading ? (
        <div className="space-y-0 divide-y divide-[var(--admin-border)]">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4 px-4 py-4">
              <div className="h-10 w-10 animate-pulse rounded-xl bg-[var(--admin-border-soft)]" />
              <div className="flex-1 space-y-2">
                <div className="h-4 w-40 animate-pulse rounded bg-[var(--admin-border-soft)]" />
                <div className="h-3 w-24 animate-pulse rounded bg-[var(--admin-border-soft)]" />
              </div>
            </div>
          ))}
        </div>
      ) : items.length === 0 ? (
        <p className="px-4 py-10 text-center text-sm text-[var(--admin-text-muted)]">
          {emptyMessage}
        </p>
      ) : (
        <div className="divide-y divide-[var(--admin-border)]">
          {items.map((item) => (
            <OverviewActivityRow key={item.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
