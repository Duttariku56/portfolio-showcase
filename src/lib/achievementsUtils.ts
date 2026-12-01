export interface Achievement {
  id: string;
  title: string;
  subtitle: string | null;
  description: string | null;
  year: number | null;
  tag: string | null;
  url: string | null;
  image_url: string | null;
  display_order: number;
  is_featured?: boolean;
}

export function normalizeAchievementUrl(value: string): string | null {
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function achievementLinkLabel(tag: string | null) {
  if (tag === "Certificate") return "View certificate";
  if (tag === "Publication") return "Read article";
  if (tag === "Talk") return "Watch talk";
  if (tag === "Award") return "View award";
  return "View link";
}

export const ACHIEVEMENT_TAGS = [
  { id: "Certificate", label: "Certificate", tone: "bg-[var(--palette-sky)] text-[var(--palette-foreground)]" },
  { id: "Award", label: "Award", tone: "bg-[var(--palette-peach)] text-[var(--palette-foreground)]" },
  { id: "Talk", label: "Talk", tone: "bg-[var(--palette-lavender)] text-[var(--palette-foreground)]" },
  { id: "Publication", label: "Publication", tone: "bg-[var(--palette-mint)] text-[var(--palette-foreground)]" },
] as const;

export type AchievementTagId = (typeof ACHIEVEMENT_TAGS)[number]["id"];

export function tagMeta(tag: string | null) {
  return ACHIEVEMENT_TAGS.find((t) => t.id === tag) ?? ACHIEVEMENT_TAGS[0];
}

export function groupByTag(items: Achievement[]) {
  const map = new Map<string, Achievement[]>();
  for (const item of items) {
    const key = item.tag?.trim() || "Other";
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(item);
  }
  return Array.from(map.entries())
    .map(([tag, list]) => ({
      tag,
      items: [...list].sort((a, b) => a.display_order - b.display_order),
    }))
    .sort((a, b) => {
      const order = ["Certificate", "Award", "Talk", "Publication", "Other"];
      return order.indexOf(a.tag) - order.indexOf(b.tag);
    });
}
