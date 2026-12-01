import { useState, type ReactNode } from "react";
import { AdminMobileNav } from "@/components/admin/AdminMobileNav";
import { AdminSidebar } from "@/components/admin/AdminSidebar";
import { AdminTopbar } from "@/components/admin/AdminTopbar";
import { cn } from "@/lib/utils";

export function AdminShell({ children }: { children: ReactNode }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className="min-h-screen bg-[var(--admin-bg)]">
      <AdminSidebar
        collapsed={sidebarCollapsed}
        onToggleCollapsed={() => setSidebarCollapsed((value) => !value)}
      />
      <div
        className={cn(
          "min-h-screen transition-[padding] lg:pl-60",
          sidebarCollapsed && "lg:pl-[76px]",
        )}
      >
        <AdminTopbar />
        <main className="px-4 py-6 pb-24 md:px-8 md:py-8 lg:pb-8">
          <div className="mx-auto max-w-[1280px]">{children}</div>
        </main>
      </div>
      <AdminMobileNav />
    </div>
  );
}
