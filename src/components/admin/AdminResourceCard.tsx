import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { adminCard } from "@/components/admin/adminStyles";

export function AdminResourceCard({
  to,
  title,
  description,
  icon,
  className,
}: {
  to: string;
  title: string;
  description: string;
  icon: ReactNode;
  className?: string;
}) {
  return (
    <Link
      to={to}
      className={cn(
        adminCard,
        "group flex items-center gap-4 p-4 transition hover:-translate-y-0.5 hover:shadow-md hover:shadow-gray-200/80",
        className,
      )}
    >
      <div className="min-w-0 flex-1">
        <p className="font-semibold text-[var(--admin-text)]">{title}</p>
        <p className="mt-1 text-sm leading-relaxed text-[var(--admin-text-muted)]">{description}</p>
      </div>
      <div className="flex shrink-0 items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--admin-bg)] text-[var(--admin-text-muted)] ring-1 ring-[var(--admin-border)]">
          {icon}
        </div>
        <ChevronRight
          size={16}
          className="text-[var(--admin-text-faint)] transition group-hover:text-[var(--admin-primary)]"
        />
      </div>
    </Link>
  );
}
