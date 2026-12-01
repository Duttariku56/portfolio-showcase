export type WorkFilter = "all" | "published" | "draft" | "featured";
export type WorkSort = "order" | "recent" | "title";
export type WorkView = "list" | "grid";

export interface WorkEntry {
  id: string;
  slug: string;
  title: string;
  is_published: boolean;
  is_featured: boolean;
  year: number | null;
  display_order: number;
  updated_at: string;
  cover_image_url: string | null;
  category_id: string | null;
  categoryLabel: string;
}

export function formatEditedAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days}d ago`;
  return new Date(iso).toLocaleDateString();
}

export function filterWorkEntries(
  rows: WorkEntry[],
  filter: WorkFilter,
  query: string,
): WorkEntry[] {
  const q = query.trim().toLowerCase();
  return rows.filter((row) => {
    if (filter === "published" && !row.is_published) return false;
    if (filter === "draft" && row.is_published) return false;
    if (filter === "featured" && !row.is_featured) return false;
    if (!q) return true;
    return (
      row.title.toLowerCase().includes(q) ||
      row.slug.toLowerCase().includes(q) ||
      row.categoryLabel.toLowerCase().includes(q) ||
      row.year?.toString().includes(q)
    );
  });
}

export function sortWorkEntries(rows: WorkEntry[], sort: WorkSort): WorkEntry[] {
  const copy = [...rows];
  if (sort === "recent") {
    return copy.sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());
  }
  if (sort === "title") {
    return copy.sort((a, b) => a.title.localeCompare(b.title));
  }
  return copy.sort((a, b) => a.display_order - b.display_order || a.title.localeCompare(b.title));
}
