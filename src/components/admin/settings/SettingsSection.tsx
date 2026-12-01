import type { ReactNode } from "react";

export function SettingsSection({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="space-y-4">
      <div>
        <h2 className="text-md font-semibold text-[var(--admin-text)]">{title}</h2>
        {description && (
          <p className="mt-1 max-w-xl text-sm leading-relaxed text-[var(--admin-text-muted)]">
            {description}
          </p>
        )}
      </div>
      {children}
    </section>
  );
}
