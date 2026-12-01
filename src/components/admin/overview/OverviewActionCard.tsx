import type { ComponentType } from "react";
import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

export function OverviewActionCard({
  to,
  icon: Icon,
  label,
  className,
}: {
  to: string;
  icon: ComponentType<{ size?: number; className?: string }>;
  label: string;
  className?: string;
}) {
  return (
    <Link
      to={to}
      className={cn(
        "flex flex-col items-center justify-center gap-3 rounded-2xl border border-[var(--admin-border)] bg-white px-4 py-6 text-center shadow-sm shadow-gray-200/40",
        className,
      )}
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--admin-primary-soft)] text-[var(--admin-primary)]">
        <Icon size={22} />
      </div>
      <span className="text-sm font-medium leading-snug text-[var(--admin-text)]">{label}</span>
    </Link>
  );
}
