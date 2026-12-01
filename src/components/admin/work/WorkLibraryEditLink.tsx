import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { buttonVariants } from "@/components/ui/button";
import { WORK_EDIT_ROUTE } from "@/components/admin/work/workLibraryNav";
import { cn } from "@/lib/utils";

export function WorkLibraryEditLink({
  id,
  children,
  className,
}: {
  id: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Link
      to={WORK_EDIT_ROUTE}
      params={{ id }}
      preload="intent"
      className={cn(
        buttonVariants({ variant: "outline", size: "sm" }),
        "relative z-10 inline-flex flex-1 rounded-lg",
        className,
      )}
    >
      {children}
    </Link>
  );
}
