import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { AdminGate } from "@/components/AdminGate";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import {
  AchievementAddPanel,
  emptyAchievementDraft,
  type AchievementDraft,
} from "@/components/admin/achievements/AchievementAddPanel";
import { AchievementEditorCard } from "@/components/admin/achievements/AchievementEditorCard";
import { adminCard } from "@/components/admin/adminStyles";
import { IDF_CERTIFICATIONS } from "@/lib/achievementsCatalog";
import { importIdfCertifications } from "@/lib/achievementsSeed";
import {
  checkFeaturedColumnAvailable,
  FEATURED_COLUMN_SQL,
  fetchAchievements,
  insertAchievement,
  setFeaturedAchievement,
  updateAchievement,
} from "@/lib/achievementsApi";
import { type Achievement } from "@/lib/achievementsUtils";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { Award, Download, ExternalLink, GraduationCap, Mic2, Plus, Trophy } from "lucide-react";

export const Route = createFileRoute("/admin/achievements")({
  component: () => (
    <AdminGate>
      <AchievementsAdmin />
    </AdminGate>
  ),
});

type Filter = "all" | "Certificate" | "Award" | "Talk" | "Publication";

function AchievementsAdmin() {
  const [rows, setRows] = useState<Achievement[]>([]);
  const [draft, setDraft] = useState<AchievementDraft>(emptyAchievementDraft);
  const [filter, setFilter] = useState<Filter>("all");
  const [importing, setImporting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [addingOpen, setAddingOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [featuredColumnReady, setFeaturedColumnReady] = useState(true);
  const autoImported = useRef(false);

  async function load() {
    try {
      const items = await fetchAchievements();
      setRows(items);
      return items;
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not load achievements");
      setRows([]);
      return [];
    }
  }

  useEffect(() => {
    async function init() {
      setLoading(true);
      const [items, featuredReady] = await Promise.all([load(), checkFeaturedColumnAvailable()]);
      setFeaturedColumnReady(featuredReady);
      if (items.length === 0 && !autoImported.current) {
        autoImported.current = true;
        await handleImport(false);
      }
      setLoading(false);
    }
    void init();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const counts = useMemo(
    () => ({
      all: rows.length,
      Certificate: rows.filter((r) => r.tag === "Certificate").length,
      Award: rows.filter((r) => r.tag === "Award").length,
      Talk: rows.filter((r) => r.tag === "Talk").length,
      Publication: rows.filter((r) => r.tag === "Publication").length,
    }),
    [rows],
  );

  const visible = useMemo(() => {
    const list = filter === "all" ? rows : rows.filter((r) => (r.tag ?? "Other") === filter);
    return [...list].sort((a, b) => a.display_order - b.display_order);
  }, [rows, filter]);

  function openAddForm() {
    setEditingId(null);
    setAddingOpen(true);
  }

  function closeAddForm() {
    setAddingOpen(false);
    setDraft(emptyAchievementDraft);
  }

  async function handleImport(replace: boolean) {
    if (
      replace &&
      rows.length > 0 &&
      !confirm("Replace all achievements with IDF certifications?")
    ) {
      return;
    }
    setImporting(true);
    try {
      const count = await importIdfCertifications({ replace });
      toast.success(`Imported ${count} certifications`);
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Import failed");
    } finally {
      setImporting(false);
    }
  }

  async function add() {
    if (!draft.title.trim()) return;
    setAdding(true);
    const nextOrder = (rows.at(-1)?.display_order ?? -1) + 1;
    const { error, urlColumnMissing, imageUrlColumnMissing } = await insertAchievement({
      title: draft.title.trim(),
      subtitle: draft.subtitle.trim() || null,
      description: draft.description.trim() || null,
      year: draft.year ? parseInt(draft.year, 10) : null,
      tag: draft.tag || null,
      url: draft.url,
      image_url: draft.image_url,
      display_order: nextOrder,
    });
    setAdding(false);
    if (error) return toast.error(error.message);
    if (urlColumnMissing) {
      toast.warning(
        "Achievement saved, but certificate URLs need a database update. Run migration 20260609120000_add_achievement_url.sql in Supabase.",
      );
    }
    if (imageUrlColumnMissing) {
      toast.warning(
        "Achievement saved, but certificate images need a database update. Run migration 20260611120000_add_achievement_image_url.sql in Supabase.",
      );
    }
    closeAddForm();
    toast.success("Achievement added");
    load();
  }

  function warnFeaturedColumnMissing() {
    setFeaturedColumnReady(false);
    toast.warning(
      "Home featured needs a database update. In Supabase → SQL Editor, run: ALTER TABLE public.achievements ADD COLUMN IF NOT EXISTS is_featured boolean NOT NULL DEFAULT false;",
      { duration: 12_000 },
    );
  }

  async function update(id: string, fields: Partial<Achievement>) {
    if (fields.is_featured === true) {
      const { error: featuredError, featuredColumnMissing } = await setFeaturedAchievement(
        id,
        true,
      );
      if (featuredColumnMissing) {
        warnFeaturedColumnMissing();
        return;
      }
      if (featuredError) {
        toast.error(featuredError.message);
        return;
      }
      setRows((rs) => rs.map((r) => (r.id === id ? { ...r, is_featured: true } : r)));
      toast.success("Shown on home page");
      return;
    }

    if (fields.is_featured === false) {
      const { error: featuredError, featuredColumnMissing } = await setFeaturedAchievement(
        id,
        false,
      );
      if (featuredColumnMissing) {
        warnFeaturedColumnMissing();
        return;
      }
      if (featuredError) {
        toast.error(featuredError.message);
        return;
      }
      setRows((rs) => rs.map((r) => (r.id === id ? { ...r, is_featured: false } : r)));
      return;
    }

    const { error, urlColumnMissing, imageUrlColumnMissing } = await updateAchievement(id, fields);
    if (error) {
      toast.error(error.message);
      return;
    }
    if (urlColumnMissing) {
      toast.warning(
        "Saved without URL - apply migration 20260609120000_add_achievement_url.sql in Supabase to enable certificate links.",
      );
    }
    if (imageUrlColumnMissing) {
      toast.warning(
        "Saved without image - apply migration 20260611120000_add_achievement_image_url.sql in Supabase to enable certificate images.",
      );
    }
    setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...fields } : r)));
  }

  async function del(id: string) {
    const item = rows.find((r) => r.id === id);
    if (!item || !confirm(`Delete "${item.title}"?`)) return;
    const { error } = await supabase.from("achievements").delete().eq("id", id);
    if (error) toast.error(error.message);
    else {
      if (editingId === id) setEditingId(null);
      toast.success("Deleted");
      load();
    }
  }

  async function move(index: number, dir: -1 | 1) {
    const j = index + dir;
    if (j < 0 || j >= visible.length) return;
    const a = visible[index];
    const b = visible[j];
    const { error: e1 } = await supabase
      .from("achievements")
      .update({ display_order: b.display_order })
      .eq("id", a.id);
    const { error: e2 } = await supabase
      .from("achievements")
      .update({ display_order: a.display_order })
      .eq("id", b.id);
    if (e1 || e2) toast.error((e1 ?? e2)?.message ?? "Could not reorder");
    else load();
  }

  const filters: Array<{ id: Filter; label: string }> = [
    { id: "all", label: "All" },
    { id: "Certificate", label: "Certificates" },
    { id: "Award", label: "Awards" },
    { id: "Talk", label: "Talks" },
    { id: "Publication", label: "Publications" },
  ];

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="Achievements"
        description="Manage certifications shown on /achievements, Skills, and the home page. Star items to highlight on home."
        actions={
          <div className="flex flex-wrap gap-2">
            <Button
              className="rounded-xl bg-[var(--admin-primary)] hover:bg-[var(--admin-primary-hover)]"
              onClick={openAddForm}
            >
              <Plus size={14} />
              Add new
            </Button>
            <Button asChild variant="outline" className="rounded-xl">
              <Link to="/achievements" target="_blank">
                <ExternalLink size={14} />
                Preview page
              </Link>
            </Button>
            <Button
              variant="outline"
              className="rounded-xl"
              disabled={importing}
              onClick={() => handleImport(rows.length > 0)}
            >
              <Download size={14} />
              {importing
                ? "Importing…"
                : rows.length === 0
                  ? "Import IDF certs"
                  : "Reset IDF certs"}
            </Button>
          </div>
        }
      />

      {addingOpen && (
        <AchievementAddPanel
          draft={draft}
          onChange={setDraft}
          onSubmit={add}
          onCancel={closeAddForm}
          busy={adding}
        />
      )}

      {!featuredColumnReady && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          <p className="font-medium">Home featured is not available yet</p>
          <p className="mt-1 text-amber-900/80">
            Your Supabase database is missing the <code className="text-xs">is_featured</code>{" "}
            column. Open Supabase → SQL Editor and run:
          </p>
          <pre className="mt-2 overflow-x-auto rounded-lg bg-white/80 p-3 text-xs text-[var(--admin-text-secondary)]">
            {FEATURED_COLUMN_SQL}
          </pre>
          <p className="mt-2 text-xs text-amber-900/70">
            Until then, the home page shows your first certificates without starring.
          </p>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={Award} label="Total" value={counts.all} />
        <StatCard icon={GraduationCap} label="Certificates" value={counts.Certificate} />
        <StatCard icon={Trophy} label="Awards & talks" value={counts.Award + counts.Talk} />
      </div>

      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {filters.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setFilter(tab.id);
                  setEditingId(null);
                }}
                className={cn(
                  "rounded-full px-3 py-1.5 text-xs font-medium transition",
                  filter === tab.id
                    ? "bg-[var(--admin-primary)] text-white"
                    : "bg-[var(--admin-border-soft)] text-[var(--admin-text-muted)] hover:bg-[var(--admin-border)]",
                )}
              >
                {tab.label}
                <span className="ml-1 opacity-70">({counts[tab.id]})</span>
              </button>
            ))}
          </div>
          <p className="text-xs text-[var(--admin-text-muted)]">
            <Mic2 size={12} className="mr-1 inline" />
            Tap pencil to edit · arrows to reorder
          </p>
        </div>

        {loading || importing ? (
          <div
            className={cn(
              adminCard,
              "px-6 py-14 text-center text-sm text-[var(--admin-text-muted)]",
            )}
          >
            {importing ? "Importing IDF certifications…" : "Loading achievements…"}
          </div>
        ) : visible.length === 0 ? (
          <div className={cn(adminCard, "flex flex-col items-center px-6 py-14 text-center")}>
            <GraduationCap size={28} className="text-[var(--admin-text-faint)]" />
            <h3 className="mt-4 text-base font-semibold text-[var(--admin-text)]">
              {filter === "all" ? "No achievements yet" : `No ${filter.toLowerCase()} items`}
            </h3>
            <p className="mt-2 max-w-sm text-sm text-[var(--admin-text-muted)]">
              {filter === "all"
                ? `Import ${IDF_CERTIFICATIONS.length} IDF certificates or use Add new above.`
                : "Try another filter or add a new entry."}
            </p>
            {filter === "all" && (
              <div className="mt-5 flex flex-wrap justify-center gap-2">
                <Button
                  className="rounded-xl bg-[var(--admin-primary)] hover:bg-[var(--admin-primary-hover)]"
                  onClick={openAddForm}
                >
                  <Plus size={14} />
                  Add new
                </Button>
                <Button
                  variant="outline"
                  className="rounded-xl"
                  disabled={importing}
                  onClick={() => handleImport(false)}
                >
                  <Download size={14} />
                  Import IDF certifications
                </Button>
              </div>
            )}
          </div>
        ) : (
          <div className="grid gap-4">
            {visible.map((item, index) => (
              <AchievementEditorCard
                key={item.id}
                item={item}
                index={index}
                total={visible.length}
                isEditing={editingId === item.id}
                onEdit={() => {
                  setAddingOpen(false);
                  setEditingId(item.id);
                }}
                onCancel={() => setEditingId(null)}
                onUpdate={update}
                onToggleFeatured={
                  featuredColumnReady
                    ? (id, featured) => update(id, { is_featured: featured })
                    : undefined
                }
                onDelete={del}
                onMove={move}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Award;
  label: string;
  value: number;
}) {
  return (
    <div className={cn(adminCard, "flex items-center gap-3 p-4")}>
      <Icon size={16} className="text-[var(--admin-primary)]" />
      <div>
        <p className="text-2xl font-semibold text-[var(--admin-text)]">{value}</p>
        <p className="text-xs text-[var(--admin-text-muted)]">{label}</p>
      </div>
    </div>
  );
}
