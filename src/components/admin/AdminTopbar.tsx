import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface AdminBreadcrumb {
  label: string;
  to?: string;
}

export function AdminTopbar() {
  return (
    <header className="sticky top-0 z-20 border-b border-[var(--admin-border)] bg-white/90 backdrop-blur-sm">
      <div className="flex h-14 items-center justify-end gap-2 px-4 md:px-8">
        <Button
          asChild
          variant="outline"
          size="sm"
          className="rounded-lg border-[var(--admin-border)] bg-white text-[var(--admin-text-secondary)] hover:bg-[var(--admin-bg)]"
        >
          <Link to="/">
            Preview Site <ArrowUpRight size={13} />
          </Link>
        </Button>
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--admin-primary)] text-2xs font-semibold text-white">
          RD
        </div>
      </div>
    </header>
  );
}
