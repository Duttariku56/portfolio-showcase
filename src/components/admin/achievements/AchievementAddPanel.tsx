import { Plus, X } from "lucide-react";
import { AchievementImageField } from "@/components/admin/achievements/AchievementImageField";
import { adminCard } from "@/components/admin/adminStyles";
import { ACHIEVEMENT_TAGS } from "@/lib/achievementsUtils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export interface AchievementDraft {
  title: string;
  subtitle: string;
  description: string;
  year: string;
  tag: string;
  url: string;
  image_url: string | null;
}

export const emptyAchievementDraft: AchievementDraft = {
  title: "",
  subtitle: "",
  description: "",
  year: new Date().getFullYear().toString(),
  tag: "Certificate",
  url: "",
  image_url: null,
};

export function AchievementAddPanel({
  draft,
  onChange,
  onSubmit,
  onCancel,
  busy,
}: {
  draft: AchievementDraft;
  onChange: (draft: AchievementDraft) => void;
  onSubmit: () => void;
  onCancel?: () => void;
  busy?: boolean;
}) {
  return (
    <div
      className={cn(
        adminCard,
        "border-[var(--admin-primary)]/30 p-4 ring-1 ring-[var(--admin-primary)]/20 sm:p-5",
      )}
    >
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-[var(--admin-text)]">New achievement</h3>
          <p className="mt-1 text-xs text-[var(--admin-text-muted)]">
            Certificates, awards, talks, or publications - shown on your public page.
          </p>
        </div>
        {onCancel && (
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="h-8 w-8 shrink-0 rounded-lg"
            onClick={onCancel}
            aria-label="Close add form"
          >
            <X size={14} />
          </Button>
        )}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div className="space-y-1.5 sm:col-span-2">
          <label className="text-xs font-medium text-[var(--admin-text-muted)]">Title</label>
          <Input
            value={draft.title}
            onChange={(e) => onChange({ ...draft, title: e.target.value })}
            placeholder="e.g. AI for Designers"
            className="rounded-lg"
          />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <label className="text-xs font-medium text-[var(--admin-text-muted)]">
            Issuer / subtitle
          </label>
          <Input
            value={draft.subtitle}
            onChange={(e) => onChange({ ...draft, subtitle: e.target.value })}
            placeholder="Interaction Design Foundation (IxDF)"
            className="rounded-lg"
          />
        </div>
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-[var(--admin-text-muted)]">Year</label>
          <Input
            type="number"
            value={draft.year}
            onChange={(e) => onChange({ ...draft, year: e.target.value })}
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
                onClick={() => onChange({ ...draft, tag: tag.id })}
                className={cn(
                  "rounded-full px-2.5 py-1 text-xs font-medium transition",
                  draft.tag === tag.id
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
          imageUrl={draft.image_url}
          onChange={(image_url) => onChange({ ...draft, image_url })}
          disabled={busy}
        />
        <div className="space-y-1.5 sm:col-span-2">
          <label className="text-xs font-medium text-[var(--admin-text-muted)]">
            Certificate / proof URL (optional)
          </label>
          <Input
            type="text"
            value={draft.url}
            onChange={(e) => onChange({ ...draft, url: e.target.value })}
            placeholder="https://certificates.interaction-design.org/..."
            className="rounded-lg"
          />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <label className="text-xs font-medium text-[var(--admin-text-muted)]">
            Description (optional)
          </label>
          <Textarea
            rows={2}
            value={draft.description}
            onChange={(e) => onChange({ ...draft, description: e.target.value })}
            placeholder="e.g. Top 10% in class"
            className="rounded-lg resize-none"
          />
        </div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <Button
          className="rounded-lg bg-[var(--admin-primary)] hover:bg-[var(--admin-primary-hover)]"
          disabled={busy || !draft.title.trim()}
          onClick={onSubmit}
        >
          <Plus size={14} />
          Add to library
        </Button>
        {onCancel && (
          <Button type="button" variant="outline" className="rounded-lg" onClick={onCancel}>
            Cancel
          </Button>
        )}
      </div>
    </div>
  );
}
