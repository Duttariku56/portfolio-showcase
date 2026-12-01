/** Arcade-inspired admin design tokens */
export const adminColors = {
  bg: "var(--admin-bg)",
  surface: "#ffffff",
  primary: "var(--admin-primary)",
  primaryHover: "var(--admin-primary-hover)",
  primarySoft: "var(--admin-primary-soft)",
  border: "var(--admin-border)",
  text: "var(--admin-text)",
  textMuted: "var(--admin-text-muted)",
};

export const adminCard =
  "rounded-xl border border-[var(--admin-border)] bg-white shadow-sm shadow-gray-200/60";

export const adminPanel =
  "rounded-xl border border-[var(--admin-border)] bg-white p-4 shadow-sm shadow-gray-200/60";

export const adminTableWrap =
  "overflow-hidden rounded-xl border border-[var(--admin-border)] bg-white shadow-sm shadow-gray-200/60";

export const adminTableHead = "bg-[var(--admin-bg)] text-left text-[var(--admin-text-muted)]";

export const adminIconTile =
  "flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--admin-primary-soft)] text-[var(--admin-primary)]";

export const adminPrimaryBtn =
  "inline-flex items-center gap-2 rounded-lg bg-[var(--admin-primary)] px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-[var(--admin-primary-hover)]";

export const adminSecondaryBtn =
  "inline-flex items-center gap-2 rounded-lg border border-[var(--admin-border)] bg-white px-4 py-2 text-sm font-medium text-[var(--admin-text)] shadow-sm transition hover:bg-[var(--admin-bg)]";

export const adminRowHover = "transition hover:bg-[var(--admin-bg)]";

export const adminFilterChip =
  "inline-flex items-center gap-1.5 rounded-lg border border-[var(--admin-border)] bg-white px-3 py-1.5 text-sm font-medium text-[var(--admin-text-secondary)] shadow-sm transition hover:bg-[var(--admin-bg)]";

export const adminBadgePublished =
  "rounded-full bg-[var(--admin-primary-soft)] px-2.5 py-1 text-xs font-medium text-[var(--admin-primary)]";

export const adminBadgeDraft =
  "rounded-full bg-[var(--admin-border-soft)] px-2.5 py-1 text-xs font-medium text-[var(--admin-text-muted)]";
