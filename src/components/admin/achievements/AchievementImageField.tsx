import { useRef, useState } from "react";
import { ImageIcon, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { uploadToBucket } from "@/lib/upload";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export function AchievementImageField({
  imageUrl,
  onChange,
  disabled,
}: {
  imageUrl: string | null;
  onChange: (url: string | null) => void;
  disabled?: boolean;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function handleFile(file: File | null | undefined) {
    if (!file || !file.type.startsWith("image/")) return;

    setUploading(true);
    try {
      const url = await uploadToBucket("portfolio-images", file);
      onChange(url);
      toast.success("Certificate image uploaded");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Upload failed");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="space-y-2 sm:col-span-2">
      <label className="text-xs font-medium text-[var(--admin-text-muted)]">
        Certificate image (optional)
      </label>

      {imageUrl ? (
        <div className="overflow-hidden rounded-lg border border-[var(--admin-border)] bg-[var(--admin-bg)]">
          <img
            src={imageUrl}
            alt="Certificate preview"
            className="h-44 w-full object-cover object-top"
          />
          <div className="flex flex-wrap gap-2 border-t border-[var(--admin-border)] p-3">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-lg"
              disabled={disabled || uploading}
              onClick={() => inputRef.current?.click()}
            >
              <Upload size={14} />
              {uploading ? "Uploading…" : "Replace image"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="rounded-lg text-destructive hover:text-destructive"
              disabled={disabled || uploading}
              onClick={() => onChange(null)}
            >
              <X size={14} />
              Remove
            </Button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          disabled={disabled || uploading}
          onClick={() => inputRef.current?.click()}
          className={cn(
            "flex w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-[#d1d5db] bg-[var(--admin-bg)] px-4 py-10 text-center transition hover:border-[var(--admin-primary)] hover:bg-[#f8fbff]",
            (disabled || uploading) && "cursor-not-allowed opacity-60",
          )}
        >
          <ImageIcon size={22} className="text-[var(--admin-text-faint)]" />
          <span className="text-sm font-medium text-[var(--admin-text-secondary)]">
            {uploading ? "Uploading…" : "Upload certificate image"}
          </span>
          <span className="text-xs text-[var(--admin-text-muted)]">
            PNG or JPG - shown on achievements & home
          </span>
        </button>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        disabled={disabled || uploading}
        onChange={(e) => void handleFile(e.target.files?.[0])}
      />
    </div>
  );
}
