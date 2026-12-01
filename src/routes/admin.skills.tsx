import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { AdminGate } from "@/components/AdminGate";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { SkillsCategoryPanel } from "@/components/admin/skills/SkillsCategoryPanel";
import { adminCard } from "@/components/admin/adminStyles";
import { RESUME_SKILLS, SKILL_CATEGORIES } from "@/lib/skillsCatalog";
import { importResumeSkills } from "@/lib/skillsSeed";
import { groupSkills, type Skill } from "@/lib/skillsUtils";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Download, Layers, Sparkles } from "lucide-react";

export const Route = createFileRoute("/admin/skills")({
  component: () => (
    <AdminGate>
      <SkillsAdmin />
    </AdminGate>
  ),
});

function SkillsAdmin() {
  const [rows, setRows] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [importing, setImporting] = useState(false);

  async function load() {
    setLoading(true);
    const { data, error } = await supabase
      .from("skills")
      .select("id,name,category,display_order")
      .order("display_order", { ascending: true });
    if (error) toast.error(error.message);
    setRows((data ?? []) as Skill[]);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  const grouped = useMemo(() => groupSkills(rows), [rows]);
  const categoryCount = grouped.length;
  const expectedCount = RESUME_SKILLS.length;

  async function handleImport(replace: boolean) {
    if (
      replace &&
      rows.length > 0 &&
      !confirm("Replace all existing skills with your resume list?")
    ) {
      return;
    }
    setImporting(true);
    try {
      const count = await importResumeSkills({ replace });
      toast.success(`Imported ${count} skills`);
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Import failed");
    } finally {
      setImporting(false);
    }
  }

  async function addSkill(category: string, name: string) {
    const inCategory = rows.filter((r) => (r.category ?? "Other") === category);
    const nextOrder = (inCategory.at(-1)?.display_order ?? -1) + 1;
    const { error } = await supabase.from("skills").insert({
      name,
      category,
      display_order: nextOrder,
    });
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Skill added");
    load();
  }

  async function updateSkill(id: string, name: string) {
    const { error } = await supabase.from("skills").update({ name }).eq("id", id);
    if (error) toast.error(error.message);
    else setRows((rs) => rs.map((r) => (r.id === id ? { ...r, name } : r)));
  }

  async function deleteSkill(id: string) {
    const skill = rows.find((r) => r.id === id);
    if (!skill || !confirm(`Delete "${skill.name}"?`)) return;
    const { error } = await supabase.from("skills").delete().eq("id", id);
    if (error) toast.error(error.message);
    else {
      toast.success("Deleted");
      load();
    }
  }

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Skills"
        description="Manage skills grouped by category. These appear on your /skills page and homepage marquee."
        actions={
          <div className="flex flex-wrap gap-2">
            {rows.length === 0 ? (
              <Button
                className="rounded-xl bg-[var(--admin-primary)] hover:bg-[var(--admin-primary-hover)]"
                disabled={importing}
                onClick={() => handleImport(false)}
              >
                <Download size={14} />
                {importing ? "Importing…" : "Import resume skills"}
              </Button>
            ) : (
              <Button
                variant="outline"
                className="rounded-xl"
                disabled={importing}
                onClick={() => handleImport(true)}
              >
                <Download size={14} />
                {importing ? "Importing…" : "Reset from resume"}
              </Button>
            )}
          </div>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <div className={cnStat()}>
          <Sparkles size={16} className="text-[var(--admin-primary)]" />
          <div>
            <p className="text-2xl font-semibold text-[var(--admin-text)]">{rows.length}</p>
            <p className="text-xs text-[var(--admin-text-muted)]">Total skills</p>
          </div>
        </div>
        <div className={cnStat()}>
          <Layers size={16} className="text-[var(--admin-primary)]" />
          <div>
            <p className="text-2xl font-semibold text-[var(--admin-text)]">{categoryCount}</p>
            <p className="text-xs text-[var(--admin-text-muted)]">Categories</p>
          </div>
        </div>
        <div className={cnStat()}>
          <Download size={16} className="text-[var(--admin-primary)]" />
          <div>
            <p className="text-2xl font-semibold text-[var(--admin-text)]">{expectedCount}</p>
            <p className="text-xs text-[var(--admin-text-muted)]">In resume template</p>
          </div>
        </div>
      </div>

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-xl bg-[var(--admin-border-soft)]" />
          ))}
        </div>
      ) : rows.length === 0 ? (
        <div className={cnEmpty()}>
          <Sparkles size={28} className="text-[var(--admin-text-faint)]" />
          <h3 className="mt-4 text-base font-semibold text-[var(--admin-text)]">No skills yet</h3>
          <p className="mt-2 max-w-md text-sm text-[var(--admin-text-muted)]">
            Import your resume skills to populate {SKILL_CATEGORIES.length} categories with{" "}
            {expectedCount} items - AI design, UX process, research, tools, and industries.
          </p>
          <Button
            className="mt-5 rounded-xl bg-[var(--admin-primary)] hover:bg-[var(--admin-primary-hover)]"
            disabled={importing}
            onClick={() => handleImport(false)}
          >
            <Download size={14} />
            Import resume skills
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {grouped.map((group, i) => (
            <SkillsCategoryPanel
              key={group.category}
              category={group.category}
              skills={group.items}
              defaultOpen={i < 3}
              onAdd={addSkill}
              onUpdate={updateSkill}
              onDelete={deleteSkill}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function cnStat() {
  return `${adminCard} flex items-center gap-3 p-4`;
}

function cnEmpty() {
  return `${adminCard} flex flex-col items-center px-6 py-14 text-center`;
}
