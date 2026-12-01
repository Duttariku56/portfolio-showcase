import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { adminTableHead, adminTableWrap } from "@/components/admin/adminStyles";

export function AdminTable({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cn(adminTableWrap, className)}>
      <table className="w-full text-sm">{children}</table>
    </div>
  );
}

export function AdminTableHead({ children }: { children: ReactNode }) {
  return <thead className={adminTableHead}>{children}</thead>;
}
