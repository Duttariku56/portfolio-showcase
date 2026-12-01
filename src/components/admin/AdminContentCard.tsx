import type { MouseEvent, ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ImageIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { adminCard } from "@/components/admin/adminStyles";

export function AdminCardActionLink({
  to,
  params,
  children,
  className,
  onClick,
}: {
  to: string;
  params?: Record<string, string>;
  children: ReactNode;
  className?: string;
  onClick?: (event: MouseEvent<HTMLAnchorElement>) => void;
}) {
  return (
    <Link
      to={to}
      params={params}
      preload="intent"
      onClick={(e) => {
        e.stopPropagation();
        onClick?.(e);
      }}
      className={cn(
        buttonVariants({ variant: "outline", size: "sm" }),
        "inline-flex flex-1 rounded-lg",
        className,
      )}
    >
      {children}
    </Link>
  );
}

export function AdminContentCard({
  to,
  params,
  onClick,
  title,
  subtitle,
  imageUrl,
  badge,
  footer,
  footerActions,
  className,
}: {
  to?: string;
  params?: Record<string, string>;
  onClick?: () => void;
  title: string;
  subtitle?: string;
  imageUrl?: string | null;
  badge?: ReactNode;
  footer?: ReactNode;
  footerActions?: ReactNode;
  className?: string;
}) {
  const cardClass = cn(adminCard, "flex flex-col overflow-hidden text-left", className);

  const inner = (
    <>
      <div className="aspect-[16/10] overflow-hidden bg-[var(--admin-border-soft)]">
        {imageUrl ? (
          <img src={imageUrl} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-[var(--admin-text-faint)]">
            <ImageIcon size={28} />
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="truncate font-semibold text-[var(--admin-text)]">{title}</p>
            {subtitle && (
              <p className="mt-1 truncate text-xs text-[var(--admin-text-muted)]">{subtitle}</p>
            )}
          </div>
          {badge}
        </div>
        {footer && (
          <div className="mt-3 flex items-center justify-between text-xs text-[var(--admin-text-faint)]">
            {footer}
          </div>
        )}
      </div>
    </>
  );

  return (
    <div className={cardClass}>
      {onClick ? (
        <button type="button" onClick={onClick} className="flex w-full flex-col text-left">
          {inner}
        </button>
      ) : to ? (
        <Link to={to} params={params} className="flex flex-col">
          {inner}
        </Link>
      ) : (
        inner
      )}
      {footerActions && (
        <div className="flex gap-2 border-t border-[var(--admin-border)] px-4 py-3">
          {footerActions}
        </div>
      )}
    </div>
  );
}
