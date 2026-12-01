import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Info } from "lucide-react";
import { cn } from "@/lib/utils";

export function OverviewInfoBanner({
  children,
  ctaLabel,
  ctaTo,
  ctaExternal,
  icon,
}: {
  children: ReactNode;
  ctaLabel: string;
  ctaTo: string;
  ctaExternal?: boolean;
  icon?: ReactNode;
}) {
  const ctaClass =
    "shrink-0 rounded-full bg-[var(--admin-primary)] px-4 py-2 text-sm font-medium text-white transition hover:bg-[var(--admin-primary-hover)]";

  return (
    <div className="flex flex-col gap-4 rounded-2xl bg-[#eef6ff] px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#dbeafe] text-[var(--admin-primary)]">
          {icon ?? <Info size={16} />}
        </div>
        <p className="text-sm leading-relaxed text-[#1e3a5f]">{children}</p>
      </div>
      {ctaExternal ? (
        <a href={ctaTo} target="_blank" rel="noreferrer" className={ctaClass}>
          {ctaLabel}
        </a>
      ) : (
        <Link to={ctaTo} className={ctaClass}>
          {ctaLabel}
        </Link>
      )}
    </div>
  );
}

export function OverviewPromoBanner({
  title,
  description,
  ctaLabel,
  ctaTo,
  className,
}: {
  title: string;
  description: string;
  ctaLabel: string;
  ctaTo: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-2xl border border-[#dbeafe] bg-gradient-to-r from-[#eef6ff] to-[#f0f9ff] p-6",
        className,
      )}
    >
      <div className="max-w-md">
        <h3 className="text-base font-semibold text-[var(--admin-text)]">{title}</h3>
        <p className="mt-2 text-sm leading-relaxed text-[var(--admin-text-muted)]">{description}</p>
        <Link
          to={ctaTo}
          className="mt-4 inline-flex rounded-full border border-[var(--admin-border)] bg-white px-4 py-2 text-sm font-medium text-[var(--admin-primary)] transition hover:bg-[var(--admin-bg)]"
        >
          {ctaLabel}
        </Link>
      </div>
    </div>
  );
}
