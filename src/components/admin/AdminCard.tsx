import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { adminCard } from "@/components/admin/adminStyles";

export function AdminCard({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn(adminCard, className)}>{children}</div>;
}
