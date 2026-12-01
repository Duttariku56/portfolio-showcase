import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AdminGate } from "@/components/AdminGate";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { AdminCard } from "@/components/admin/AdminCard";
import { AdminPanel } from "@/components/admin/AdminPanel";
import { adminPrimaryBtn } from "@/components/admin/adminStyles";
import { supabase } from "@/integrations/supabase/client";
import { uploadToBucket } from "@/lib/upload";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { ArrowDown, ArrowUp, Images, Trash2, Upload } from "lucide-react";

export const Route = createFileRoute("/admin/hero-images")({
  component: () => (
    <AdminGate>
      <HeroImagesAdmin />
    </AdminGate>
  ),
});

interface HeroImage {
  id: string;
  image_url: string;
  alt_text: string | null;
  display_order: number;
  is_active: boolean;
}

function HeroImagesAdmin() {
  const [rows, setRows] = useState<HeroImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);

  async function load() {
    setLoading(true);
    const { data } = await supabase
      .from("hero_images")
      .select("*")
      .order("display_order", { ascending: true });
    setRows(data ?? []);
    setLoading(false);
  }
  useEffect(() => {
    load();
  }, []);

  async function onUpload(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const nextOrder = rows.length > 0 ? Math.max(...rows.map((r) => r.display_order)) + 1 : 0;
      for (let i = 0; i < files.length; i++) {
        const url = await uploadToBucket("portfolio-images", files[i]);
        await supabase.from("hero_images").insert({
          image_url: url,
          alt_text: "",
          display_order: nextOrder + i,
          is_active: false,
        });
      }
      toast.success(`Uploaded ${files.length} image${files.length === 1 ? "" : "s"}`);
      await load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function updateRow(id: string, patch: Partial<HeroImage>) {
    const { error } = await supabase.from("hero_images").update(patch).eq("id", id);
    if (error) toast.error(error.message);
    else setRows((rs) => rs.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  }

  async function del(id: string) {
    if (!confirm("Remove this hero image?")) return;
    const { error } = await supabase.from("hero_images").delete().eq("id", id);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Removed");
    load();
  }

  async function move(idx: number, dir: -1 | 1) {
    const j = idx + dir;
    if (j < 0 || j >= rows.length) return;
    const a = rows[idx],
      b = rows[j];
    const [{ error: errA }, { error: errB }] = await Promise.all([
      supabase.from("hero_images").update({ display_order: b.display_order }).eq("id", a.id),
      supabase.from("hero_images").update({ display_order: a.display_order }).eq("id", b.id),
    ]);
    if (errA || errB) toast.error(errA?.message ?? errB?.message ?? "Reorder failed");
    load();
  }

  return (
    <div className="space-y-8">
      <AdminPageHeader
        title="Hero images"
        description="Upload portrait-friendly images for the homepage hero carousel. Only active images rotate every 3.5 seconds."
      />

      <AdminPanel className="flex items-center justify-between">
        <span className="text-sm text-muted-foreground">Add new hero images</span>
        <label className={adminPrimaryBtn + " cursor-pointer"}>
          <Upload size={14} />
          {uploading ? "Uploading…" : "Upload images"}
          <input
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={(e) => {
              onUpload(e.target.files);
              e.target.value = "";
            }}
            disabled={uploading}
          />
        </label>
      </AdminPanel>

      {loading ? (
        <p className="text-muted-foreground">Loading…</p>
      ) : rows.length === 0 ? (
        <AdminCard className="p-8 text-center text-sm text-muted-foreground">
          No hero images yet. Upload some to start the carousel.
        </AdminCard>
      ) : (
        <div className="space-y-3">
          {rows.map((r, i) => (
            <AdminCard key={r.id} className="flex flex-col items-start gap-4 p-4 sm:flex-row">
              <img
                src={r.image_url}
                alt={r.alt_text ?? ""}
                className="h-36 w-28 object-cover bg-[var(--admin-bg)]"
              />
              <div className="w-full flex-1 space-y-3">
                <Input
                  placeholder="Alt text (for accessibility)"
                  value={r.alt_text ?? ""}
                  onChange={(e) =>
                    setRows((rs) =>
                      rs.map((x) => (x.id === r.id ? { ...x, alt_text: e.target.value } : x)),
                    )
                  }
                  onBlur={(e) => updateRow(r.id, { alt_text: e.target.value })}
                />
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label className="flex items-center gap-2 text-sm">
                    <Switch
                      checked={r.is_active}
                      onCheckedChange={(v) => updateRow(r.id, { is_active: v })}
                    />
                    <span>{r.is_active ? "Active" : "Hidden"}</span>
                  </label>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => move(i, -1)}
                      disabled={i === 0}
                      className="rounded-lg p-2 hover:bg-[var(--admin-bg)] disabled:opacity-30"
                    >
                      <ArrowUp size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => move(i, 1)}
                      disabled={i === rows.length - 1}
                      className="rounded-lg p-2 hover:bg-[var(--admin-bg)] disabled:opacity-30"
                    >
                      <ArrowDown size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => del(r.id)}
                      className="rounded-lg p-2 text-destructive hover:bg-[var(--admin-bg)]"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </AdminCard>
          ))}
        </div>
      )}
    </div>
  );
}
