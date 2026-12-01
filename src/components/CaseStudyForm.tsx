import { useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { uploadToBucket } from "@/lib/upload";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { CaseStudyFormPreview } from "@/components/case-study/admin/CaseStudyFormPreview";
import { slugifyTitle } from "@/components/case-study/admin/caseStudyWizard";
import { BlockCanvasEditor } from "@/components/case-study/blocks/BlockCanvasEditor";
import { parseBlocks } from "@/components/case-study/blocks/blockTypes";
import { CaseStudyDocument } from "@/components/case-study/CaseStudyDocument";
import { formStateToDocument } from "@/components/case-study/formStateToDocument";
import type {
  CaseStudyFormState,
  HeaderFieldKey,
} from "@/components/case-study/admin/caseStudyFormPersistence";
import {
  autoSaveStatusLabel,
  useCaseStudyAutoSave,
} from "@/components/case-study/admin/useCaseStudyAutoSave";
import { SettingsSection } from "@/components/admin/settings/SettingsSection";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { ChevronDown, Eye, EyeOff, ImageIcon, X } from "lucide-react";

interface Category {
  id: string;
  label: string;
}

type FormState = CaseStudyFormState;

const empty: FormState = {
  slug: "",
  title: "",
  tagline: "",
  client: "",
  role: "",
  year: "",
  duration: "",
  team: "",
  tools: "",
  tags: "",
  cover_image_url: "",
  hero_image_url: "",
  external_link: "",
  category_id: "",
  project_type: "",
  industry: "",
  hidden_fields: [],
  content_sections: [],
  body_html: "",
  is_published: false,
  is_featured: false,
  display_order: "0",
};

type FormStep = "content" | "details";

/** New projects start with this placeholder title so blocks can autosave on
 *  the content step immediately - matches Behance, where a project exists as
 *  soon as you start adding to the canvas, before you've named it. Renaming
 *  it on the details step just overwrites this like any other edit. */
const UNTITLED_PLACEHOLDER = "Untitled project";

export function CaseStudyForm({ id }: { id?: string }) {
  const navigate = useNavigate();
  const [f, setF] = useState<FormState>(() =>
    id ? empty : { ...empty, title: UNTITLED_PLACEHOLDER },
  );
  const [loading, setLoading] = useState(!!id);
  const [saving, setSaving] = useState(false);
  const [autoSlug, setAutoSlug] = useState(!id);
  const [step, setStep] = useState<FormStep>("content");
  const [previewOpen, setPreviewOpen] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    supabase
      .from("work_categories")
      .select("id,label")
      .order("display_order")
      .then(({ data }) => {
        setCategories(data ?? []);
      });
  }, []);

  const {
    entryId,
    status: autoSaveStatus,
    persist,
    markHydrated,
    hasTitle,
  } = useCaseStudyAutoSave({ routeId: id, f, loading });

  useEffect(() => {
    if (!id && !loading) {
      markHydrated({ ...empty, title: UNTITLED_PLACEHOLDER });
    }
  }, [id, loading, markHydrated]);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    supabase
      .from("case_studies")
      .select("*")
      .eq("id", id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (error) {
          toast.error(error.message);
          setLoading(false);
          return;
        }
        if (data) {
          // Preserve every field from the old rich editor (tags, category, client,
          // role, content_sections blocks, etc.) even though this simplified form
          // only exposes a few of them — otherwise saving an older case study here
          // would silently wipe out data this form doesn't show.
          const next: FormState = {
            slug: data.slug,
            title: data.title,
            tagline: data.tagline ?? "",
            client: data.client ?? "",
            role: data.role ?? "",
            year: data.year?.toString() ?? "",
            duration: data.duration ?? "",
            team: data.team ?? "",
            tools: (data.tools ?? []).join(", "),
            tags: (data.tags ?? []).join(", "),
            cover_image_url: data.cover_image_url ?? "",
            hero_image_url: data.hero_image_url ?? data.cover_image_url ?? "",
            external_link: data.external_link ?? "",
            category_id: data.category_id ?? "",
            project_type: data.project_type ?? "",
            industry: (data as { industry?: string | null }).industry ?? "",
            hidden_fields: ((data.hidden_fields ?? []) as string[]).filter(
              Boolean,
            ) as HeaderFieldKey[],
            content_sections: parseBlocks(data.content_sections),
            body_html: data.body_html ?? "",
            display_order: data.display_order.toString(),
            is_published: data.is_published,
            is_featured: data.is_featured,
          };
          setF(next);
          markHydrated(next);
        }
        setLoading(false);
      });
  }, [id, markHydrated]);

  useEffect(() => {
    if (autoSlug && f.title) {
      setF((prev) => ({ ...prev, slug: slugifyTitle(f.title) }));
    }
  }, [f.title, autoSlug]);

  function update<K extends keyof FormState>(key: K, val: FormState[K]) {
    setF((prev) => ({ ...prev, [key]: val }));
  }

  async function handleUpload(file: File, onUrl: (url: string) => void) {
    try {
      const url = await uploadToBucket("portfolio-images", file);
      onUrl(url);
      toast.success("Uploaded");
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Upload failed");
    }
  }

  async function publish() {
    if (!hasTitle) {
      toast.error("Add a project title before publishing");
      return;
    }
    setSaving(true);
    const ok = await persist({ publish: true });
    setSaving(false);
    if (ok) navigate({ to: "/admin/work" });
  }

  async function saveDraft() {
    if (!hasTitle) {
      toast.error("Add a project title first");
      return;
    }
    setSaving(true);
    await persist({ publish: false });
    setSaving(false);
  }

  if (loading) {
    return (
      <div className="mx-auto flex max-w-3xl flex-col items-center justify-center gap-3 py-24 text-sm text-[var(--admin-text-muted)]">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--admin-border)] border-t-[var(--admin-primary)]" />
        Loading entry…
      </div>
    );
  }

  const saveLabel = autoSaveStatusLabel(autoSaveStatus);
  const categoryLabel = categories.find((c) => c.id === f.category_id)?.label ?? "";

  const stepContent = (
    <div className="min-w-0 space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-[var(--admin-text)]">
            {id ? "Edit project" : "New project"}
          </h1>
          <p className="mt-1 text-sm text-[var(--admin-text-muted)]">
            Build the page from content blocks - title and other details go on the next step.
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          className="flex-none rounded-lg"
          onClick={() => setPreviewOpen(true)}
        >
          <Eye size={16} />
          Preview
        </Button>
      </div>

      <SettingsSection
        title="Content"
        description="Add blocks in any order to build the page - there's no fixed case-study structure."
      >
        <BlockCanvasEditor
          blocks={f.content_sections}
          onChange={(blocks) => update("content_sections", blocks)}
          onUpload={handleUpload}
        />
      </SettingsSection>

      <details className="group rounded-xl border border-[var(--admin-border)] bg-white open:pb-5">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-5 py-4 text-sm font-medium text-[var(--admin-text)]">
          <span>
            Advanced: raw HTML
            {f.body_html.trim() && (
              <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-medium text-amber-700">
                Active - overrides content blocks
              </span>
            )}
          </span>
          <ChevronDown
            size={16}
            className="text-[var(--admin-text-faint)] transition group-open:rotate-180"
          />
        </summary>
        <div className="space-y-4 px-5">
          <p className="text-xs text-[var(--admin-text-muted)]">
            For one-off pixel-accurate layouts the block editor can't reproduce (e.g. exported
            straight from Figma). When this has content, it completely replaces the content blocks
            above on the public page. Leave it empty to use the blocks instead.
          </p>

          <label className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg border border-[var(--admin-border)] bg-white px-4 py-2.5 text-sm font-medium text-[var(--admin-text)] shadow-sm transition hover:bg-[var(--admin-bg)]">
            Upload HTML file
            <input
              type="file"
              accept=".html,text/html"
              className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (!file) return;
                const text = await file.text();
                update("body_html", text);
                toast.success("HTML loaded");
              }}
            />
          </label>

          <textarea
            value={f.body_html}
            onChange={(e) => update("body_html", e.target.value)}
            placeholder="Paste or edit raw HTML here..."
            rows={16}
            className="w-full rounded-lg border border-[var(--admin-border)] bg-white p-3 font-mono text-xs leading-relaxed focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--admin-primary)]"
          />

          <div className="space-y-2">
            <p className="text-xs font-medium text-[var(--admin-text)]">
              Images for hand-written HTML
            </p>
            <p className="text-xs text-[var(--admin-text-muted)]">
              Upload an image to get a URL, then paste it into the HTML above.
            </p>
            <ImageUrlUploader onUpload={handleUpload} />
          </div>
        </div>
      </details>
    </div>
  );

  const stepDetails = (
    <div className="min-w-0 space-y-6">
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-[var(--admin-text)]">
          Title &amp; details
        </h1>
        <p className="mt-1 text-sm text-[var(--admin-text-muted)]">
          The top of the project page (title, short description, client, role, type, hero
          image) and how the project appears on the Work page and Home cards.
        </p>
      </div>

      <SettingsSection
        title="Project cover"
        description="Required. This image and the fields below are what show up on your work library and homepage cards - opening the project shows only its content."
      >
        <div className="grid gap-6 md:grid-cols-[minmax(0,18rem)_1fr]">
          <div className="space-y-2">
            <p className="text-xs font-medium text-[var(--admin-text)]">How it'll look</p>
            <ProjectCardPreview
              url={f.cover_image_url}
              title={f.title}
              tagline={f.tagline}
              onUpload={(file) => handleUpload(file, (u) => update("cover_image_url", u))}
            />
            <Input
              value={f.cover_image_url}
              onChange={(e) => update("cover_image_url", e.target.value)}
              placeholder="https://..."
              className="text-xs"
            />
          </div>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label>Title</Label>
              <Input
                value={f.title}
                onChange={(e) => update("title", e.target.value)}
                placeholder="Project name"
                required
                aria-required
              />
              <p className="text-xs text-[var(--admin-text-faint)]">
                Shows at /work/{f.slug || "your-slug"} -{" "}
                {autoSlug ? (
                  <button
                    type="button"
                    onClick={() => setAutoSlug(false)}
                    className="underline underline-offset-2 hover:text-[var(--admin-text)]"
                  >
                    edit URL
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setAutoSlug(true)}
                    className="underline underline-offset-2 hover:text-[var(--admin-text)]"
                  >
                    reset to auto
                  </button>
                )}
              </p>
              {!autoSlug && (
                <Input
                  value={f.slug}
                  onChange={(e) => update("slug", e.target.value)}
                  placeholder="my-case-study"
                  className="text-xs"
                />
              )}
            </div>
            <div className="space-y-1.5">
              <Label>Short description (optional)</Label>
              <Input
                value={f.tagline}
                onChange={(e) => update("tagline", e.target.value)}
                placeholder="One line shown on your work library card"
              />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Client</Label>
                <Input
                  value={f.client}
                  onChange={(e) => update("client", e.target.value)}
                  placeholder="e.g. Company name"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Role</Label>
                <Input
                  value={f.role}
                  onChange={(e) => update("role", e.target.value)}
                  placeholder="e.g. Product Designer"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Type</Label>
                <Input
                  value={f.project_type}
                  onChange={(e) => update("project_type", e.target.value)}
                  placeholder="e.g. Mobile app, B2B SaaS"
                />
                <p className="text-xs text-[var(--admin-text-faint)]">
                  Also used for the filter buttons on the Work page.
                </p>
              </div>
            </div>
            <ChipInput
              label="Tags"
              description="Shown as filters on your work page."
              values={f.tags
                .split(",")
                .map((t) => t.trim())
                .filter(Boolean)}
              onChange={(values) => update("tags", values.join(", "))}
              placeholder="Add a tag, press Enter"
            />
            <div className="space-y-1.5">
              <Label>Category</Label>
              <select
                value={f.category_id}
                onChange={(e) => update("category_id", e.target.value)}
                className="flex h-10 w-full rounded-lg border border-[var(--admin-border)] bg-white px-3 py-2 text-sm"
              >
                <option value="">- Uncategorised -</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <ChipInput
              label="Tools used"
              description="What software, hardware, or materials you used."
              values={f.tools
                .split(",")
                .map((t) => t.trim())
                .filter(Boolean)}
              onChange={(values) => update("tools", values.join(", "))}
              placeholder="Add a tool, press Enter"
            />
          </div>
        </div>
      </SettingsSection>

      <SettingsSection
        title="Visibility"
        description="When on, this project is visible on your public work page."
      >
        <div className="flex items-center justify-between gap-4 rounded-lg border border-[var(--admin-border)] bg-white px-4 py-3">
          <div className="flex items-center gap-2 text-sm font-medium text-[var(--admin-text)]">
            {f.is_published ? <Eye size={16} /> : <EyeOff size={16} />}
            {f.is_published ? "Published" : "Draft"}
          </div>
          <Switch
            checked={f.is_published}
            disabled={!hasTitle}
            onCheckedChange={(v) => {
              if (v && !hasTitle) {
                toast.error("Add a project title before publishing");
                return;
              }
              update("is_published", v);
            }}
          />
        </div>
      </SettingsSection>
    </div>
  );

  return (
    <div className="mx-auto max-w-[1480px] px-1 sm:px-0">
      <div className="mb-6 flex gap-1 border-b border-[var(--admin-border)]">
        <StepTab active={step === "content"} onClick={() => setStep("content")}>
          1. Add content
        </StepTab>
        <StepTab active={step === "details"} onClick={() => setStep("details")}>
          2. Title &amp; details
        </StepTab>
      </div>

      <div className="grid gap-8 xl:grid-cols-[minmax(0,42rem)_minmax(0,1fr)] xl:items-start">
        {step === "content" ? stepContent : stepDetails}

        <div className="hidden min-w-0 xl:block">
          <CaseStudyFormPreview form={f} categoryLabel={categoryLabel} />
        </div>
      </div>

      {previewOpen && (
        <div className="fixed inset-0 z-50 flex flex-col bg-[var(--admin-bg)]">
          <div className="flex items-center justify-between border-b border-[var(--admin-border)] bg-white px-4 py-3">
            <div className="flex items-center gap-2 text-sm font-medium text-[var(--admin-text)]">
              <Eye size={16} />
              Preview - how this looks on the actual site
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="rounded-lg"
              onClick={() => setPreviewOpen(false)}
            >
              <X size={14} />
              Close
            </Button>
          </div>
          <div className="flex-1 overflow-y-auto bg-white">
            <CaseStudyDocument
              data={formStateToDocument(f, categoryLabel)}
              variant="page"
              emptyStateHint="Add a block from the panel on the left to get started."
            />
          </div>
        </div>
      )}

      <div className="sticky bottom-4 z-10 mt-8 flex flex-col gap-3 rounded-xl border border-[var(--admin-border)] bg-white/95 px-4 py-3 shadow-lg shadow-gray-200/60 backdrop-blur-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="outline"
            className="rounded-lg"
            onClick={() => navigate({ to: "/admin/work" })}
          >
            Back to library
          </Button>
          {saveLabel && (
            <span
              className={cn(
                "text-xs",
                autoSaveStatus === "error" ? "text-destructive" : "text-[var(--admin-text-faint)]",
                autoSaveStatus === "unsaved" && "text-amber-600",
                autoSaveStatus === "needs_title" && "text-amber-600",
              )}
            >
              {saveLabel}
            </span>
          )}
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          {entryId && (
            <Button asChild variant="outline" className="rounded-lg">
              <Link to="/admin/work/$id" params={{ id: entryId }} target="_blank">
                Full page
              </Link>
            </Button>
          )}
          <Button
            type="button"
            variant="outline"
            className="rounded-lg"
            disabled={saving}
            onClick={saveDraft}
          >
            Save draft
          </Button>
          {step === "content" ? (
            <Button
              type="button"
              className="rounded-lg bg-[var(--admin-primary)] hover:bg-[var(--admin-primary-hover)]"
              disabled={!hasTitle}
              onClick={() => setStep("details")}
            >
              Next: Title &amp; details
            </Button>
          ) : (
            <>
              <Button
                type="button"
                variant="outline"
                className="rounded-lg"
                onClick={() => setStep("content")}
              >
                Back to content
              </Button>
              <Button
                type="button"
                className="rounded-lg bg-[var(--admin-primary)] hover:bg-[var(--admin-primary-hover)]"
                disabled={saving || autoSaveStatus === "saving" || !hasTitle}
                onClick={publish}
              >
                {saving ? "Publishing…" : "Publish"}
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function StepTab({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "-mb-px border-b-2 px-3 py-2.5 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--admin-primary)] focus-visible:ring-offset-1",
        active
          ? "border-[var(--admin-primary)] text-[var(--admin-text)]"
          : "border-transparent text-[var(--admin-text-muted)] hover:text-[var(--admin-text)]",
      )}
    >
      {children}
    </button>
  );
}

/** Mirrors the real /work and homepage grid card (see ProjectsGrid.tsx) so
 *  what you see here is exactly what visitors see - this is the only place
 *  title/tagline/cover actually appear publicly now that the project page
 *  itself is pure content. */
function ProjectCardPreview({
  url,
  title,
  tagline,
  onUpload,
}: {
  url: string;
  title: string;
  tagline: string;
  onUpload: (file: File) => void;
}) {
  return (
    <div>
      <div className="group relative aspect-[16/10] overflow-hidden bg-[var(--admin-border-soft)]">
        {url ? (
          <img src={url} alt="" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full items-center justify-center text-[var(--admin-text-faint)]">
            <ImageIcon size={28} />
          </div>
        )}
        <label className="absolute inset-0 flex cursor-pointer items-center justify-center bg-black/0 opacity-0 transition group-hover:bg-black/30 group-hover:opacity-100">
          <span className="rounded-md bg-white/90 px-3 py-1.5 text-xs font-medium text-[var(--admin-text)] shadow">
            {url ? "Replace" : "Upload"}
          </span>
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onUpload(file);
              e.target.value = "";
            }}
          />
        </label>
      </div>
      <div className="mt-3 px-0.5">
        <h3 className="text-base font-medium text-[var(--admin-text)]">
          {title.trim() || "Untitled project"}
        </h3>
        {tagline && <p className="mt-1 text-sm text-[var(--admin-text-muted)]">{tagline}</p>}
      </div>
    </div>
  );
}

function ChipInput({
  label,
  description,
  values,
  onChange,
  placeholder,
}: {
  label: string;
  description?: string;
  values: string[];
  onChange: (values: string[]) => void;
  placeholder?: string;
}) {
  const [draft, setDraft] = useState("");

  function commit() {
    const value = draft.trim();
    setDraft("");
    if (value && !values.includes(value)) onChange([...values, value]);
  }

  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {description && <p className="text-xs text-[var(--admin-text-faint)]">{description}</p>}
      <div className="flex flex-wrap items-center gap-1.5 rounded-lg border border-[var(--admin-border)] bg-white p-2">
        {values.map((value) => (
          <span
            key={value}
            className="inline-flex items-center gap-1 rounded-full bg-[var(--admin-border-soft)] px-2.5 py-1 text-xs font-medium text-[var(--admin-text)]"
          >
            {value}
            <button
              type="button"
              onClick={() => onChange(values.filter((v) => v !== value))}
              className="text-[var(--admin-text-faint)] hover:text-[var(--admin-text)]"
              aria-label={`Remove ${value}`}
            >
              <X size={12} />
            </button>
          </span>
        ))}
        <input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === ",") {
              e.preventDefault();
              commit();
            } else if (e.key === "Backspace" && !draft && values.length > 0) {
              onChange(values.slice(0, -1));
            }
          }}
          onBlur={commit}
          placeholder={values.length === 0 ? placeholder : ""}
          className="min-w-[120px] flex-1 border-0 bg-transparent p-1 text-sm text-[var(--admin-text)] outline-none placeholder:text-[var(--admin-text-faint)] focus:outline-none focus:ring-0"
        />
      </div>
    </div>
  );
}

function ImageUrlUploader({
  onUpload,
}: {
  onUpload: (file: File, onUrl: (url: string) => void) => void;
}) {
  const [urls, setUrls] = useState<string[]>([]);

  return (
    <div className="space-y-3">
      <UploadButton
        onUpload={(file) => onUpload(file, (url) => setUrls((prev) => [url, ...prev]))}
      />
      {urls.length > 0 && (
        <div className="space-y-2">
          {urls.map((url) => (
            <div key={url} className="flex items-center gap-2">
              <Input value={url} readOnly className="text-xs" />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  navigator.clipboard.writeText(url);
                  toast.success("Copied");
                }}
              >
                Copy
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function UploadButton({ onUpload }: { onUpload: (file: File) => void }) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-lg border border-[var(--admin-border)] bg-white px-3 py-2 text-sm font-medium text-[var(--admin-text)] shadow-sm transition hover:bg-[var(--admin-bg)]">
      Upload
      <input
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) onUpload(file);
          e.target.value = "";
        }}
      />
    </label>
  );
}
