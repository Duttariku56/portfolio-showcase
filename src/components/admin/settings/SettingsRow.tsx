import { useId, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/** A visible label + description paired with a form control. The label/description
 *  are wired up as an accessible group name via aria-labelledby/aria-describedby
 *  (not a <label htmlFor>, since `children` can be more than one control) so
 *  screen readers announce what a field is for, not just "text field". */
export function SettingsRow({
  icon,
  label,
  description,
  children,
  stacked,
}: {
  icon?: ReactNode;
  label: string;
  description?: string;
  children: ReactNode;
  stacked?: boolean;
}) {
  const labelId = useId();
  const descriptionId = useId();
  return (
    <div
      role="group"
      aria-labelledby={labelId}
      aria-describedby={description ? descriptionId : undefined}
      className={cn(
        "px-4 py-4",
        stacked
          ? "space-y-3"
          : "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-6",
      )}
    >
      <div className="flex min-w-0 items-start gap-3">
        {icon && (
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[var(--admin-border)] bg-[var(--admin-bg)] text-[var(--admin-text-faint)]">
            {icon}
          </div>
        )}
        <div className="min-w-0">
          <p id={labelId} className="text-sm font-medium text-[var(--admin-text)]">
            {label}
          </p>
          {description && (
            <p
              id={descriptionId}
              className="mt-0.5 text-xs leading-relaxed text-[var(--admin-text-muted)]"
            >
              {description}
            </p>
          )}
        </div>
      </div>
      <div className={cn("min-w-0", !stacked && "w-full sm:w-72 sm:shrink-0")}>{children}</div>
    </div>
  );
}
