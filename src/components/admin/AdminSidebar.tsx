import { Link, useRouterState } from "@tanstack/react-router";
import { ChevronLeft, ChevronRight, ExternalLink, Search } from "lucide-react";
import { adminNavItems, isActive } from "@/components/admin/adminNav";
import { cn } from "@/lib/utils";

export function AdminSidebar({
  collapsed,
  onToggleCollapsed,
}: {
  collapsed: boolean;
  onToggleCollapsed: () => void;
}) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-30 hidden flex-col border-r border-[var(--admin-border)] bg-white shadow-sm shadow-gray-200/40 lg:flex",
        collapsed ? "w-[76px]" : "w-60",
      )}
    >
      <div className="flex h-14 items-center justify-between border-b border-[var(--admin-border)] px-4">
        <Link to="/admin/overview" className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--admin-primary)] text-2xs font-bold text-white">
            RD
          </span>
          {!collapsed && (
            <span className="truncate text-sm font-semibold text-[var(--admin-text)]">
              Portfolio
            </span>
          )}
        </Link>
        <button
          type="button"
          onClick={onToggleCollapsed}
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-[var(--admin-text-faint)] hover:bg-[var(--admin-bg)] hover:text-[var(--admin-text)]"
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
        </button>
      </div>

      {!collapsed && (
        <div className="border-b border-[var(--admin-border)] px-3 py-3">
          <div className="flex items-center gap-2 rounded-lg border border-[var(--admin-border)] bg-[var(--admin-bg)] px-3 py-2 text-sm text-[var(--admin-text-faint)]">
            <Search size={14} className="shrink-0" />
            <span>Search…</span>
            <kbd className="ml-auto rounded border border-[var(--admin-border)] bg-white px-1.5 py-0.5 text-2xs font-medium text-[var(--admin-text-faint)]">
              ⌘K
            </kbd>
          </div>
        </div>
      )}

      <nav className="flex-1 overflow-y-auto px-3 py-4">
        {!collapsed && (
          <p className="mb-2 px-2 text-2xs font-medium uppercase tracking-wider text-[var(--admin-text-faint)]">
            Manage
          </p>
        )}
        <div className="space-y-0.5">
          {adminNavItems.map((item) => {
            const active = isActive(pathname, item);
            const Icon = item.icon;
            return (
              <div key={item.to}>
                <Link
                  to={item.to}
                  className={cn(
                    "flex h-9 items-center gap-2.5 rounded-lg px-2.5 text-sm font-medium transition-colors",
                    active
                      ? "bg-[var(--admin-primary-soft)] text-[var(--admin-primary)]"
                      : "text-[var(--admin-text-muted)] hover:bg-[var(--admin-bg)] hover:text-[var(--admin-text)]",
                    collapsed && "justify-center px-0",
                  )}
                >
                  <Icon size={16} className="shrink-0" />
                  {!collapsed && <span>{item.label}</span>}
                </Link>
                {!collapsed && active && item.children && (
                  <div className="ml-6 mt-0.5 space-y-0.5 border-l border-[var(--admin-border)] pl-2.5">
                    {item.children.map((child) => (
                      <Link
                        key={child.to}
                        to={child.to}
                        className={cn(
                          "block rounded-md px-2 py-1.5 text-xs transition-colors",
                          pathname === child.to
                            ? "font-medium text-[var(--admin-primary)]"
                            : "text-[var(--admin-text-faint)] hover:text-[var(--admin-text)]",
                        )}
                      >
                        {child.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </nav>

      <div className="border-t border-[var(--admin-border)] p-3">
        <div
          className={cn(
            "rounded-lg border border-[var(--admin-border)] bg-[var(--admin-bg)] p-3",
            collapsed && "flex justify-center",
          )}
        >
          {!collapsed ? (
            <>
              <p className="text-xs font-medium text-[var(--admin-text)]">Live portfolio</p>
              <p className="mt-0.5 text-2xs text-[var(--admin-text-muted)]">
                Connected to Supabase
              </p>
              <Link
                to="/"
                className="mt-2 inline-flex items-center gap-1 text-2xs font-medium text-[var(--admin-primary)] hover:underline"
              >
                View site <ExternalLink size={10} />
              </Link>
            </>
          ) : (
            <ExternalLink size={14} className="text-[var(--admin-primary)]" />
          )}
        </div>
      </div>
    </aside>
  );
}
