import { useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { adminNavItems, isActive } from "@/components/admin/adminNav";
import { cn } from "@/lib/utils";

export function AdminMobileNav() {
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const primaryItems = adminNavItems.slice(0, 4);

  return (
    <>
      <nav className="fixed inset-x-3 bottom-3 z-40 rounded-2xl border border-[var(--admin-border)] bg-white px-2 pb-[env(safe-area-inset-bottom)] shadow-lg shadow-gray-200/60 lg:hidden">
        <div className="grid h-14 grid-cols-5 items-center gap-1">
          {primaryItems.map((item) => {
            const active = isActive(pathname, item);
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={cn(
                  "flex h-11 flex-col items-center justify-center gap-0.5 rounded-xl text-2xs font-medium",
                  active
                    ? "bg-[var(--admin-primary-soft)] text-[var(--admin-primary)]"
                    : "text-[var(--admin-text-faint)]",
                )}
              >
                <Icon size={16} />
                {item.label}
              </Link>
            );
          })}
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="flex h-11 flex-col items-center justify-center gap-0.5 rounded-xl text-2xs font-medium text-[var(--admin-text-faint)]"
          >
            <Menu size={16} />
            More
          </button>
        </div>
      </nav>

      {open && (
        <div className="fixed inset-0 z-50 bg-black/20 backdrop-blur-sm lg:hidden">
          <div className="absolute inset-x-3 bottom-3 rounded-2xl border border-[var(--admin-border)] bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-[var(--admin-border)] p-4">
              <p className="text-sm font-semibold text-[var(--admin-text)]">Navigation</p>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg hover:bg-[var(--admin-bg)]"
                aria-label="Close menu"
              >
                <X size={16} />
              </button>
            </div>
            <div className="max-h-[70vh] overflow-y-auto p-2">
              {adminNavItems.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.to} className="p-1">
                    <Link
                      to={item.to}
                      onClick={() => setOpen(false)}
                      className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-[var(--admin-text-secondary)] hover:bg-[var(--admin-bg)]"
                    >
                      <Icon size={16} />
                      {item.label}
                    </Link>
                    {item.children && (
                      <div className="ml-8 mt-0.5 space-y-0.5">
                        {item.children.map((child) => (
                          <Link
                            key={child.to}
                            to={child.to}
                            onClick={() => setOpen(false)}
                            className="block rounded-lg px-3 py-1.5 text-sm text-[var(--admin-text-muted)] hover:bg-[var(--admin-bg)]"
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
          </div>
        </div>
      )}
    </>
  );
}
