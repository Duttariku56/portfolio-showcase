import { useState } from "react";
import { ChevronDown, Plus, Trash2 } from "lucide-react";
import { adminCard } from "@/components/admin/adminStyles";
import { getCategoryMeta } from "@/lib/skillsCatalog";
import type { Skill } from "@/lib/skillsUtils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

const tierBadge: Record<string, string> = {
  primary: "bg-[var(--admin-primary-soft)] text-[var(--admin-primary)]",
  standard: "bg-[var(--admin-border-soft)] text-[var(--admin-text-muted)]",
  tools: "bg-amber-50 text-amber-700",
  industries: "bg-emerald-50 text-emerald-700",
};

export function SkillsCategoryPanel({
  category,
  skills,
  defaultOpen = true,
  onAdd,
  onUpdate,
  onDelete,
}: {
  category: string;
  skills: Skill[];
  defaultOpen?: boolean;
  onAdd: (category: string, name: string) => Promise<void>;
  onUpdate: (id: string, name: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const [draft, setDraft] = useState("");
  const [adding, setAdding] = useState(false);
  const meta = getCategoryMeta(category);

  async function handleAdd() {
    const name = draft.trim();
    if (!name) return;
    setAdding(true);
    await onAdd(category, name);
    setDraft("");
    setAdding(false);
  }

  return (
    <div className={cn(adminCard, "overflow-hidden")}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center gap-3 px-4 py-4 text-left transition hover:bg-[var(--admin-bg)] sm:px-5"
      >
        <ChevronDown
          size={16}
          className={cn(
            "shrink-0 text-[var(--admin-text-faint)] transition-transform",
            open && "rotate-180",
          )}
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-semibold text-[var(--admin-text)]">{category}</h3>
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-2xs font-medium uppercase",
                tierBadge[meta.tier],
              )}
            >
              {meta.tier}
            </span>
            <span className="text-xs text-[var(--admin-text-faint)]">{skills.length} skills</span>
          </div>
          {meta.description && (
            <p className="mt-1 line-clamp-1 text-xs text-[var(--admin-text-muted)]">
              {meta.description}
            </p>
          )}
        </div>
      </button>

      {open && (
        <div className="border-t border-[var(--admin-border)] px-4 py-4 sm:px-5">
          <div className="flex flex-wrap gap-2">
            {skills.map((skill) => (
              <div
                key={skill.id}
                className="group inline-flex items-center gap-1 rounded-lg border border-[var(--admin-border)] bg-white pl-3 pr-1 py-1"
              >
                <Input
                  defaultValue={skill.name}
                  className="h-7 min-w-[120px] max-w-[220px] border-0 bg-transparent px-0 text-sm shadow-none focus-visible:ring-0"
                  onBlur={(e) => {
                    const next = e.target.value.trim();
                    if (next && next !== skill.name) void onUpdate(skill.id, next);
                  }}
                />
                <button
                  type="button"
                  onClick={() => onDelete(skill.id)}
                  className="rounded p-1 text-[var(--admin-text-faint)] opacity-0 transition hover:bg-red-50 hover:text-destructive group-hover:opacity-100"
                  aria-label={`Delete ${skill.name}`}
                >
                  <Trash2 size={12} />
                </button>
              </div>
            ))}
          </div>

          <div className="mt-4 flex gap-2">
            <Input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Add a skill…"
              className="max-w-xs rounded-lg"
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  void handleAdd();
                }
              }}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-lg"
              disabled={adding || !draft.trim()}
              onClick={() => void handleAdd()}
            >
              <Plus size={14} />
              Add
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
