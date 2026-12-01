import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AdminGate } from "@/components/AdminGate";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { AdminCard } from "@/components/admin/AdminCard";
import { adminPrimaryBtn } from "@/components/admin/adminStyles";
import { supabase } from "@/integrations/supabase/client";
import { uploadToBucket } from "@/lib/upload";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Upload, X } from "lucide-react";

export const Route = createFileRoute("/admin/photos")({
  component: () => (
    <AdminGate>
      <PhotosAdmin />
    </AdminGate>
  ),
});

interface Photo {
  id: string;
  image_url: string;
  caption: string | null;
  location: string | null;
  display_order: number;
  is_published: boolean;
}

function PhotosAdmin() {
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [uploading, setUploading] = useState(false);

  async function load() {
    const { data } = await supabase
      .from("photos")
      .select("*")
      .order("display_order", { ascending: true });
    setPhotos(data ?? []);
  }
  useEffect(() => {
    load();
  }, []);

  async function onFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const nextOrder = (photos.at(-1)?.display_order ?? 0) + 1;
      for (let i = 0; i < files.length; i++) {
        const url = await uploadToBucket("photos", files[i]);
        await supabase.from("photos").insert({ image_url: url, display_order: nextOrder + i });
      }
      toast.success(`Uploaded ${files.length}`);
      load();
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  async function patch(id: string, fields: Partial<Photo>) {
    const { error } = await supabase.from("photos").update(fields).eq("id", id);
    if (error) toast.error(error.message);
  }

  async function del(id: string) {
    if (!confirm("Delete this photo?")) return;
    const { error } = await supabase.from("photos").delete().eq("id", id);
    if (error) toast.error(error.message);
    else load();
  }

  return (
    <div className="space-y-8">
      <AdminPageHeader
        title="Photos"
        description="Upload and publish photography for your portfolio gallery."
        actions={
          <label className={adminPrimaryBtn + " cursor-pointer"}>
            <Upload size={14} />
            {uploading ? "Uploading…" : "Bulk upload"}
            <input
              type="file"
              multiple
              accept="image/*"
              className="hidden"
              onChange={(e) => onFiles(e.target.files)}
            />
          </label>
        }
      />

      {photos.length === 0 ? (
        <AdminCard className="p-8 text-center text-sm text-muted-foreground">
          No photos yet. Use bulk upload to add your first images.
        </AdminCard>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {photos.map((p) => (
            <AdminCard key={p.id} className="overflow-hidden">
              <img src={p.image_url} className="h-48 w-full object-cover" alt="" />
              <div className="space-y-2 p-4">
                <Input
                  placeholder="Caption"
                  defaultValue={p.caption ?? ""}
                  onBlur={(e) => patch(p.id, { caption: e.target.value || null })}
                />
                <Input
                  placeholder="Location"
                  defaultValue={p.location ?? ""}
                  onBlur={(e) => patch(p.id, { location: e.target.value || null })}
                />
                <Input
                  type="number"
                  placeholder="Order"
                  defaultValue={p.display_order}
                  onBlur={(e) => patch(p.id, { display_order: parseInt(e.target.value, 10) || 0 })}
                />
                <div className="flex items-center justify-between pt-1">
                  <label className="flex items-center gap-2 text-sm">
                    <Switch
                      defaultChecked={p.is_published}
                      onCheckedChange={(v) => patch(p.id, { is_published: v })}
                    />
                    Published
                  </label>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => del(p.id)}
                    className="text-destructive"
                  >
                    <X size={14} /> Delete
                  </Button>
                </div>
              </div>
            </AdminCard>
          ))}
        </div>
      )}
    </div>
  );
}
