import { adminCard } from "@/components/admin/adminStyles";
import { cn } from "@/lib/utils";
import { Briefcase, FileEdit, Sparkles, Globe } from "lucide-react";

export function WorkLibraryStats({
  total,
  published,
  drafts,
  featured,
  loading,
}: {
  total: number;
  published: number;
  drafts: number;
  featured: number;
  loading?: boolean;
}) {
  const items = [
    {
      label: "Total",
      value: total,
      icon: Briefcase,
      tone: "text-[var(--admin-primary)] bg-[var(--admin-primary-soft)]",
    },
    { label: "Published", value: published, icon: Globe, tone: "text-emerald-600 bg-emerald-50" },
    {
      label: "Drafts",
      value: drafts,
      icon: FileEdit,
      tone: "text-[var(--admin-text-muted)] bg-[var(--admin-border-soft)]",
    },
    { label: "Featured", value: featured, icon: Sparkles, tone: "text-amber-600 bg-amber-50" },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {items.map((item) => (
        <div key={item.label} className={cn(adminCard, "flex items-center gap-3 p-4")}>
          <div
            className={cn(
              "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl",
              item.tone,
            )}
          >
            <item.icon size={16} />
          </div>
          <div>
            <p className="text-xs font-medium text-[var(--admin-text-faint)]">{item.label}</p>
            <p className="text-xl font-semibold tabular-nums text-[var(--admin-text)]">
              {loading ? "-" : item.value}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}
