import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { adminCard } from "@/components/admin/adminStyles";

export function SettingsList({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn(adminCard, "divide-y divide-[var(--admin-border)]", className)}>
      {children}
    </div>
  );
}
