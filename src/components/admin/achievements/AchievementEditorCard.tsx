import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, ExternalLink, Pencil, Star, Trash2, X } from "lucide-react";
import { AchievementImageField } from "@/components/admin/achievements/AchievementImageField";
import { adminCard } from "@/components/admin/adminStyles";
import {
  ACHIEVEMENT_TAGS,
  achievementLinkLabel,
  normalizeAchievementUrl,
  tagMeta,
  type Achievement,
} from "@/lib/achievementsUtils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

type EditFields = {
  title: string;
  subtitle: string;
  description: string;
  year: string;
  tag: string;
  url: string;
  image_url: string | null;
};

function toEditFields(item: Achievement): EditFields {
  return {
    title: item.title,
    subtitle: item.subtitle ?? "",
    description: item.description ?? "",
    year: item.year?.toString() ?? "",
    tag: item.tag ?? "Certificate",
    url: item.url ?? "",
    image_url: item.image_url ?? null,
  };
}

export function AchievementEditorCard({
  item,
  index,
  total,
  isEditing,
  onEdit,
  onCancel,
  onUpdate,
  onDelete,
  onMove,
  onToggleFeatured,
}: {
  item: Achievement;
  index: number;
  total: number;
  isEditing: boolean;
  onEdit: () => void;
  onCancel: () => void;
  onUpdate: (id: string, fields: Partial<Achievement>) => Promise<void>;
  onToggleFeatured?: (id: string, featured: boolean) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onMove: (index: number, dir: -1 | 1) => Promise<void>;
}) {
  const meta = tagMeta(item.tag);
  const [fields, setFields] = useState<EditFields>(() => toEditFields(item));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isEditing) setFields(toEditFields(item));
  }, [isEditing, item]);

  async function handleSave() {
    const title = fields.title.trim();
    if (!title) return;

    setSaving(true);
    await onUpdate(item.id, {
      title,
      subtitle: fields.subtitle.trim() || null,
      description: fields.description.trim() || null,
      year: fields.year ? parseInt(fields.year, 10) : null,
      tag: fields.tag || null,
      url: normalizeAchievementUrl(fields.url),
      image_url: fields.image_url,
    });
    setSaving(false);
    onCancel();
  }

  function handleCancel() {
    setFields(toEditFields(item));
    onCancel();
  }

  if (!isEditing) {
    return (
      <article className={cn(adminCard, "flex flex-col gap-3 p-4 sm:p-5")}>
        <div className="flex items-start justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={cn("rounded-full px-2.5 py-1 text-2xs font-medium uppercase", meta.tone)}
            >
              {item.tag ?? "Other"}
            </span>
            {item.year && (
              <span className="text-xs text-[var(--admin-text-muted)]">{item.year}</span>
            )}
            {item.is_featured && (
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-2xs font-medium text-amber-800">
                Home featured
              </span>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-1">
            {onToggleFeatured && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className={cn(
                  "h-8 w-8 rounded-lg",
                  item.is_featured && "text-amber-600 hover:text-amber-700",
                )}
                onClick={() => onToggleFeatured(item.id, !item.is_featured)}
                aria-label={item.is_featured ? "Remove from home" : "Feature on home"}
              >
                <Star size={14} className={item.is_featured ? "fill-current" : undefined} />
              </Button>
            )}
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-lg"
              disabled={index === 0}
              onClick={() => onMove(index, -1)}
              aria-label="Move up"
            >
              <ArrowUp size={14} />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-lg"
              disabled={index === total - 1}
              onClick={() => onMove(index, 1)}
              aria-label="Move down"
            >
              <ArrowDown size={14} />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-lg"
              onClick={onEdit}
              aria-label={`Edit ${item.title}`}
            >
              <Pencil size={14} />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8 rounded-lg text-destructive hover:bg-red-50 hover:text-destructive"
              onClick={() => onDelete(item.id)}
              aria-label={`Delete ${item.title}`}
            >
              <Trash2 size={14} />
            </Button>
          </div>
        </div>

        {item.image_url && (
          <img
            src={item.image_url}
            alt={item.title}
            className="h-36 w-full rounded-lg border border-[var(--admin-border)] object-cover object-top"
          />
        )}

        <div>
          <h3 className="text-base font-semibold text-[var(--admin-text)]">{item.title}</h3>
          {item.subtitle && (
            <p className="mt-1 text-sm text-[var(--admin-text-muted)]">{item.subtitle}</p>
          )}
          {item.description && (
            <p className="mt-2 text-sm leading-relaxed text-[var(--admin-text-secondary)]">
              {item.description}
            </p>
          )}
          {item.url && (
            <a
              href={item.url}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--admin-primary)] hover:underline"
            >
              <ExternalLink size={14} />
              {achievementLinkLabel(item.tag)}
            </a>
          )}
        </div>

        <p className="text-2xs text-[var(--admin-text-faint)]">
          Display order #{item.display_order + 1}
        </p>
      </article>
    );
  }

  return (
    <article
      className={cn(
        adminCard,
        "flex flex-col gap-4 border-[var(--admin-primary)]/30 p-4 ring-1 ring-[var(--admin-primary)]/20 sm:p-5",
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs font-medium uppercase tracking-wide text-[var(--admin-primary)]">
          Editing
        </p>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-8 w-8 rounded-lg"
          onClick={handleCancel}
          aria-label="Cancel editing"
        >
          <X size={14} />
        </Button>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5 sm:col-span-2">
          <label className="text-xs font-medium text-[var(--admin-text-muted)]">Title</label>
          <Input
            value={fields.title}
            onChange={(e) => setFields((f) => ({ ...f, title: e.target.value }))}
            className="rounded-lg"
          />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <label className="text-xs font-medium text-[var(--admin-text-muted)]">
            Issuer / subtitle
          </label>
          <Input
            value={fields.subtitle}
            onChange={(e) => setFields((f) => ({ ...f, subtitle: e.target.value }))}
            placeholder="e.g. Interaction Design Foundation"
            className="rounded-lg"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-[var(--admin-text-muted)]">Year</label>
          <Input
            type="number"
            value={fields.year}
            onChange={(e) => setFields((f) => ({ ...f, year: e.target.value }))}
            className="rounded-lg"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-[var(--admin-text-muted)]">Type</label>
          <div className="flex flex-wrap gap-1.5">
            {ACHIEVEMENT_TAGS.map((tag) => (
              <button
                key={tag.id}
                type="button"
                onClick={() => setFields((f) => ({ ...f, tag: tag.id }))}
                className={cn(
                  "rounded-full px-2.5 py-1 text-xs font-medium transition",
                  fields.tag === tag.id
                    ? tag.tone
                    : "bg-[var(--admin-border-soft)] text-[var(--admin-text-muted)] hover:bg-[var(--admin-border)]",
                )}
              >
                {tag.label}
              </button>
            ))}
          </div>
        </div>
        <AchievementImageField
          imageUrl={fields.image_url}
          onChange={(image_url) => setFields((f) => ({ ...f, image_url }))}
          disabled={saving}
        />
        <div className="space-y-1.5 sm:col-span-2">
          <label className="text-xs font-medium text-[var(--admin-text-muted)]">
            Certificate / proof URL
          </label>
          <Input
            type="text"
            value={fields.url}
            onChange={(e) => setFields((f) => ({ ...f, url: e.target.value }))}
            placeholder="https://certificates.interaction-design.org/..."
            className="rounded-lg"
          />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <label className="text-xs font-medium text-[var(--admin-text-muted)]">Description</label>
          <Textarea
            rows={2}
            value={fields.description}
            onChange={(e) => setFields((f) => ({ ...f, description: e.target.value }))}
            placeholder="Distinction, talk topic, or short context"
            className="resize-none rounded-lg"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button
          className="rounded-lg bg-[var(--admin-primary)] hover:bg-[var(--admin-primary-hover)]"
          disabled={saving || !fields.title.trim()}
          onClick={() => void handleSave()}
        >
          {saving ? "Saving…" : "Save changes"}
        </Button>
        <Button type="button" variant="outline" className="rounded-lg" onClick={handleCancel}>
          Cancel
        </Button>
      </div>
    </article>
  );
}
