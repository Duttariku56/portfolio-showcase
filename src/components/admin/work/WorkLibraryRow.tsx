import { Link } from "@tanstack/react-router";
import { AdminCardActionLink } from "@/components/admin/AdminContentCard";
import { WORK_EDIT_ROUTE, WORK_VIEW_ROUTE } from "@/components/admin/work/workLibraryNav";
import { adminCard } from "@/components/admin/adminStyles";
import { WorkPublishToggle } from "@/components/admin/work/WorkPublishToggle";
import type { WorkEntry } from "@/components/admin/work/workLibraryUtils";
import { formatEditedAgo } from "@/components/admin/work/workLibraryUtils";
import { Checkbox } from "@/components/ui/checkbox";
import { cn } from "@/lib/utils";
import { Eye, ImageIcon, Pencil, Sparkles } from "lucide-react";

export function WorkLibraryRow({
  entry,
  selected,
  onToggleSelect,
  onTogglePublished,
}: {
  entry: WorkEntry;
  selected: boolean;
  onToggleSelect: (id: string, checked: boolean) => void;
  onTogglePublished: (id: string, published: boolean) => void;
}) {
  return (
    <div
      className={cn(
        adminCard,
        "group flex flex-col gap-4 p-4 sm:flex-row sm:items-center",
        entry.is_featured && "ring-1 ring-amber-200/80",
        selected &&
          "border-[var(--admin-primary)] bg-[#f8fbff] ring-1 ring-[var(--admin-primary)]/30",
      )}
    >
      <div className="flex shrink-0 items-center pt-1 sm:pt-0" onClick={(e) => e.stopPropagation()}>
        <Checkbox
          checked={selected}
          onCheckedChange={(checked) => onToggleSelect(entry.id, checked === true)}
          aria-label={`Select ${entry.title}`}
          className="h-4 w-4 rounded border-[#d1d5db] data-[state=checked]:border-[var(--admin-primary)] data-[state=checked]:bg-[var(--admin-primary)]"
        />
      </div>

      <Link
        to="/admin/work/$id"
        params={{ id: entry.id }}
        className="flex min-w-0 flex-1 items-center gap-4"
      >
        <div className="h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-[var(--admin-border-soft)]">
          {entry.cover_image_url ? (
            <img src={entry.cover_image_url} alt="" className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-[var(--admin-text-faint)]">
              <ImageIcon size={18} />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate text-sm font-semibold text-[var(--admin-text)]">{entry.title}</p>
            {entry.is_featured && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-2xs font-medium uppercase tracking-wide text-amber-700">
                <Sparkles size={10} />
                Featured
              </span>
            )}
          </div>
          <p className="mt-1 truncate text-xs text-[var(--admin-text-muted)]">
            /{entry.slug}
            {entry.year ? ` · ${entry.year}` : ""}
            {entry.categoryLabel ? ` · ${entry.categoryLabel}` : ""}
          </p>
          <p className="mt-1 text-xs text-[var(--admin-text-faint)]">
            Order #{entry.display_order} · Edited {formatEditedAgo(entry.updated_at)}
          </p>
        </div>
      </Link>

      <div className="flex shrink-0 items-center gap-3 sm:flex-col sm:items-end lg:flex-row lg:items-center">
        <WorkPublishToggle
          published={entry.is_published}
          onChange={(published) => onTogglePublished(entry.id, published)}
        />
        <AdminCardActionLink to={WORK_EDIT_ROUTE} params={{ id: entry.id }} className="flex-none">
          <Pencil size={14} />
          Edit
        </AdminCardActionLink>
        <AdminCardActionLink
          to={WORK_VIEW_ROUTE}
          params={{ id: entry.id }}
          className="hidden flex-none sm:inline-flex"
        >
          <Eye size={14} />
          View
        </AdminCardActionLink>
      </div>
    </div>
  );
}
