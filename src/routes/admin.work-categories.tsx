import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AdminGate } from "@/components/AdminGate";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { X } from "lucide-react";

export const Route = createFileRoute("/admin/work-categories")({
  component: () => (
    <AdminGate>
      <CategoriesAdmin />
    </AdminGate>
  ),
});

interface Cat {
  id: string;
  label: string;
  slug: string;
  display_order: number;
  is_visible: boolean;
}

function slugify(s: string) {
  return s
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function CategoriesAdmin() {
  const [rows, setRows] = useState<Cat[]>([]);
  const [label, setLabel] = useState("");
  const [order, setOrder] = useState("0");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftLabel, setDraftLabel] = useState("");

  async function load() {
    const { data } = await supabase.from("work_categories").select("*").order("display_order");
    setRows(data ?? []);
  }
  useEffect(() => {
    load();
  }, []);

  async function add() {
    if (!label.trim()) return;
    const { error } = await supabase.from("work_categories").insert({
      label: label.trim(),
      slug: slugify(label),
      display_order: parseInt(order) || 0,
    });
    if (error) return toast.error(error.message);
    setLabel("");
    setOrder("0");
    toast.success("Added");
    load();
  }

  async function saveEdit(c: Cat) {
    const nextLabel = draftLabel.trim();
    if (!nextLabel) return toast.error("Label cannot be empty");
    const nextSlug = slugify(nextLabel);
    if (!nextSlug) return toast.error("Label must contain letters or numbers");
    const { error } = await supabase
      .from("work_categories")
      .update({ label: nextLabel, slug: nextSlug })
      .eq("id", c.id);
    if (error) return toast.error(error.message);
    setEditingId(null);
    setDraftLabel("");
    toast.success("Updated");
    load();
  }

  async function toggle(c: Cat) {
    const { error } = await supabase
      .from("work_categories")
      .update({ is_visible: !c.is_visible })
      .eq("id", c.id);
    if (error) toast.error(error.message);
    else load();
  }
  async function del(id: string) {
    if (!confirm("Delete? Projects in this category will become uncategorised.")) return;
    const { error } = await supabase.from("work_categories").delete().eq("id", id);
    if (error) toast.error(error.message);
    else load();
  }

  return (
    <div className="space-y-8">
      <AdminPageHeader title="Work categories" description="Filter chips shown on the Work page." />

      <div className="grid gap-3 rounded-xl border border-[var(--admin-border)] bg-white p-4 shadow-sm shadow-gray-200/60 sm:grid-cols-[1fr_120px_auto]">
        <Input
          placeholder="Label (e.g. Experiments)"
          value={label}
          onChange={(e) => setLabel(e.target.value)}
        />
        <Input
          type="number"
          placeholder="Order"
          value={order}
          onChange={(e) => setOrder(e.target.value)}
        />
        <Button
          onClick={add}
          className="rounded-lg bg-[var(--admin-primary)] hover:bg-[var(--admin-primary-hover)]"
        >
          Add
        </Button>
      </div>

      <ul className="divide-y divide-[var(--admin-border)] overflow-hidden rounded-xl border border-[var(--admin-border)] bg-white shadow-sm shadow-gray-200/60">
        {rows.map((c) => {
          const isEditing = editingId === c.id;
          const previewSlug = slugify(draftLabel);
          return (
            <li
              key={c.id}
              className="flex items-center justify-between gap-4 px-4 py-3 text-sm transition hover:bg-[var(--admin-bg)]"
            >
              <div className="min-w-0 flex-1">
                {isEditing ? (
                  <div className="flex flex-col gap-1 max-w-sm">
                    <Input
                      value={draftLabel}
                      onChange={(e) => setDraftLabel(e.target.value)}
                      placeholder="Category label"
                    />
                    <span className="text-xs text-muted-foreground">
                      /{previewSlug || "-"} · #{c.display_order}
                    </span>
                  </div>
                ) : (
                  <>
                    <span className="font-medium">{c.label}</span>
                    <span className="ml-3 text-muted-foreground text-xs">
                      /{c.slug} · #{c.display_order}
                    </span>
                  </>
                )}
              </div>
              <div className="flex items-center gap-3">
                <label className="flex items-center gap-2 text-xs text-muted-foreground">
                  <Switch checked={c.is_visible} onCheckedChange={() => toggle(c)} />
                  Visible
                </label>
                {isEditing ? (
                  <>
                    <Button size="sm" onClick={() => saveEdit(c)}>
                      Save
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setEditingId(null);
                        setDraftLabel("");
                      }}
                    >
                      Cancel
                    </Button>
                  </>
                ) : (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setEditingId(c.id);
                      setDraftLabel(c.label);
                    }}
                  >
                    Edit
                  </Button>
                )}
                <button onClick={() => del(c.id)} className="text-destructive">
                  <X size={14} />
                </button>
              </div>
            </li>
          );
        })}
        {rows.length === 0 && (
          <li className="px-4 py-6 text-muted-foreground text-sm">
            No categories yet. Add one above.
          </li>
        )}
      </ul>
    </div>
  );
}
