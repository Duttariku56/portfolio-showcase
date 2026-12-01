import { categorySortIndex, getCategoryMeta, type SkillCategoryMeta } from "@/lib/skillsCatalog";

export interface Skill {
  id: string;
  name: string;
  category: string | null;
  display_order: number;
}

export interface GroupedSkills {
  category: string;
  meta: SkillCategoryMeta;
  items: Skill[];
}

export function groupSkills(skills: Skill[]): GroupedSkills[] {
  const map = new Map<string, Skill[]>();

  for (const skill of skills) {
    const key = skill.category?.trim() || "Other";
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(skill);
  }

  return Array.from(map.entries())
    .map(([category, items]) => ({
      category,
      meta: getCategoryMeta(category),
      items: [...items].sort((a, b) => a.display_order - b.display_order),
    }))
    .sort((a, b) => categorySortIndex(a.category) - categorySortIndex(b.category));
}
