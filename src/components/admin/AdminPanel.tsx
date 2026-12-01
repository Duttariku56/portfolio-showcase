import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { adminPanel } from "@/components/admin/adminStyles";

export function AdminPanel({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn(adminPanel, className)}>{children}</div>;
}
