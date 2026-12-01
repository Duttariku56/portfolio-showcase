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

export function WorkLibraryGridCard({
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
        "group flex flex-col overflow-hidden",
        entry.is_featured && "ring-1 ring-amber-200/80",
        selected &&
          "border-[var(--admin-primary)] bg-[#f8fbff] ring-1 ring-[var(--admin-primary)]/30",
      )}
    >
      <div className="relative">
        <Link to="/admin/work/$id" params={{ id: entry.id }} className="block">
          <div className="relative aspect-[16/10] bg-[var(--admin-border-soft)]">
            {entry.cover_image_url ? (
              <img src={entry.cover_image_url} alt="" className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center text-[var(--admin-text-faint)]">
                <ImageIcon size={28} />
              </div>
            )}
            {entry.is_featured && (
              <span className="absolute right-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-2 py-1 text-2xs font-medium uppercase tracking-wide text-amber-700 shadow-sm">
                <Sparkles size={10} />
                Featured
              </span>
            )}
          </div>
          <div className="space-y-2 p-4">
            <p className="line-clamp-2 text-sm font-semibold leading-snug text-[var(--admin-text)]">
              {entry.title}
            </p>
            <p className="truncate text-xs text-[var(--admin-text-muted)]">
              {entry.year ? `${entry.year} · ` : ""}/{entry.slug}
            </p>
            {entry.categoryLabel && (
              <p className="text-xs text-[var(--admin-text-faint)]">{entry.categoryLabel}</p>
            )}
            <p className="text-xs text-[var(--admin-text-faint)]">
              Edited {formatEditedAgo(entry.updated_at)}
            </p>
          </div>
        </Link>
        <div
          className="absolute left-3 top-3 z-10 rounded-md bg-white/95 p-1 shadow-sm"
          onClick={(e) => e.stopPropagation()}
        >
          <Checkbox
            checked={selected}
            onCheckedChange={(checked) => onToggleSelect(entry.id, checked === true)}
            aria-label={`Select ${entry.title}`}
            className="h-4 w-4 rounded border-[#d1d5db] data-[state=checked]:border-[var(--admin-primary)] data-[state=checked]:bg-[var(--admin-primary)]"
          />
        </div>
      </div>
      <div className="flex items-center justify-between border-t border-[var(--admin-border)] px-4 py-3">
        <WorkPublishToggle
          published={entry.is_published}
          onChange={(published) => onTogglePublished(entry.id, published)}
        />
        <div className="flex gap-2">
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
    </div>
  );
}
