import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AdminGate } from "@/components/AdminGate";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { AdminTable, AdminTableHead } from "@/components/admin/AdminTable";
import { adminRowHover } from "@/components/admin/adminStyles";
import { supabase } from "@/integrations/supabase/client";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { ArrowUp, ArrowDown } from "lucide-react";

export const Route = createFileRoute("/admin/pages")({
  component: () => (
    <AdminGate>
      <PagesAdmin />
    </AdminGate>
  ),
});

interface PageRow {
  id: string;
  slug: string;
  label: string;
  path: string;
  is_visible: boolean;
  sort_order: number;
}

function PagesAdmin() {
  const [rows, setRows] = useState<PageRow[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const { data, error } = await supabase
      .from("pages")
      .select("id,slug,label,path,is_visible,sort_order")
      .order("sort_order", { ascending: true });
    if (error) toast.error(error.message);
    setRows((data ?? []) as PageRow[]);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function patch(id: string, fields: Partial<PageRow>) {
    const { error } = await supabase.from("pages").update(fields).eq("id", id);
    if (error) toast.error(error.message);
    else setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...fields } : r)));
  }

  async function move(idx: number, dir: -1 | 1) {
    const j = idx + dir;
    if (j < 0 || j >= rows.length) return;
    const a = rows[idx];
    const b = rows[j];
    const { error: e1 } = await supabase
      .from("pages")
      .update({ sort_order: b.sort_order })
      .eq("id", a.id);
    const { error: e2 } = await supabase
      .from("pages")
      .update({ sort_order: a.sort_order })
      .eq("id", b.id);
    if (e1 || e2) {
      toast.error((e1 ?? e2)?.message ?? "Failed to reorder pages");
      return;
    }
    load();
  }

  return (
    <div className="space-y-8">
      <AdminPageHeader
        title="Navigation"
        description="Manage page visibility and ordering. Creating or deleting pages is disabled."
      />

      {loading ? (
        <p className="text-muted-foreground">Loading…</p>
      ) : rows.length === 0 ? (
        <p className="text-muted-foreground">No pages found.</p>
      ) : (
        <AdminTable>
          <AdminTableHead>
            <tr>
              <th className="px-4 py-3 font-medium">Page</th>
              <th className="px-4 py-3 font-medium">Path</th>
              <th className="px-4 py-3 font-medium">Visible</th>
              <th className="px-4 py-3 font-medium">Order</th>
              <th className="px-4 py-3 font-medium text-right">Reorder</th>
            </tr>
          </AdminTableHead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={r.id} className={`border-t border-black/[0.06] ${adminRowHover}`}>
                <td className="px-4 py-3">
                  <div className="font-medium">{r.label}</div>
                  <div className="text-xs text-muted-foreground">{r.slug}</div>
                </td>
                <td className="px-4 py-3">
                  <span className="text-muted-foreground">{r.path}</span>
                </td>
                <td className="px-4 py-3">
                  <label className="inline-flex items-center gap-2">
                    <Switch
                      checked={r.is_visible}
                      onCheckedChange={(v) => patch(r.id, { is_visible: v })}
                    />
                    <span className="text-xs text-muted-foreground">
                      {r.is_visible ? "On" : "Off"}
                    </span>
                  </label>
                </td>
                <td className="w-[120px] px-4 py-3">
                  <Input
                    type="number"
                    defaultValue={r.sort_order}
                    onBlur={async (e) => {
                      const next = parseInt(e.target.value, 10);
                      if (Number.isNaN(next)) return;
                      if (next === r.sort_order) return;
                      await patch(r.id, { sort_order: next });
                      load();
                    }}
                  />
                </td>
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => move(i, -1)}
                      disabled={i === 0}
                      className="rounded-lg p-2 hover:bg-[var(--admin-bg)] disabled:opacity-30"
                      aria-label="Move up"
                    >
                      <ArrowUp size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => move(i, 1)}
                      disabled={i === rows.length - 1}
                      className="rounded-lg p-2 hover:bg-[var(--admin-bg)] disabled:opacity-30"
                      aria-label="Move down"
                    >
                      <ArrowDown size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </AdminTable>
      )}
    </div>
  );
}
