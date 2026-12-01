import { ImageIcon, Plus, Trash2 } from "lucide-react";
import type { Block } from "@/components/case-study/blocks/blockTypes";
import "@/styles/case-study.css";

/**
 * The three blocks that make up the case-study page template (see the Figma
 * "Case study" template):
 *
 *   case_section  eyebrow + heading + text, with an optional note or image beside it
 *                 (used for Overview, The problem, Outcome...)
 *   case_steps    eyebrow + heading + a row of short numbered steps
 *   case_screens  eyebrow + images, each full width or half width
 *
 * Each block has two modes. On the public page (editable=false) it renders the
 * template. In the admin canvas (editable=true) it renders the same fields as a
 * simple form, so nothing about the layout can be broken while editing.
 * Section numbers "(01)", "(02)"... come from the block's position, not from data.
 */

interface TemplateBlockProps {
  block: Block;
  editable?: boolean;
  /** 1-based position among template blocks; set by BlockList. */
  sectionNumber?: number;
  onChange?: (content: Record<string, unknown>) => void;
  onUpload?: (file: File, onUrl: (url: string) => void) => void;
}

const str = (v: unknown) => (typeof v === "string" ? v : "");

function Eyebrow({ number, label }: { number?: number; label: string }) {
  if (!label.trim() && !number) return null;
  const n = number ? `(${String(number).padStart(2, "0")})` : "";
  return (
    <p className="cs-eyebrow">
      {n}
      {n && label ? " " : ""}
      {label}
    </p>
  );
}

/**
 * Renders plain text the way editors type it:
 *   - a blank line starts a new paragraph
 *   - a paragraph where every line starts with "- " becomes a bullet list
 *   - a paragraph starting with "## " becomes a small sub-heading
 */
function Paragraphs({ text }: { text: string }) {
  return (
    <>
      {text
        .split(/\n{2,}/)
        .map((chunk) => chunk.trim())
        .filter(Boolean)
        .map((chunk, i) => {
          const lines = chunk.split("\n");
          if (chunk.startsWith("## ")) return <h4 key={i}>{chunk.slice(3)}</h4>;
          if (lines.every((l) => l.startsWith("- "))) {
            return (
              <ul key={i}>
                {lines.map((l, j) => (
                  <li key={j}>{l.slice(2)}</li>
                ))}
              </ul>
            );
          }
          return <p key={i}>{chunk}</p>;
        })}
    </>
  );
}

/* ---------- admin form helpers ---------- */

const inputClass =
  "w-full rounded-lg border border-[var(--admin-border)] bg-white px-3 py-2 text-sm text-[var(--admin-text)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--admin-primary)]";

function FormField({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block space-y-1">
      <span className="text-xs font-medium text-[var(--admin-text)]">{label}</span>
      {children}
      {hint && <span className="block text-2xs text-[var(--admin-text-faint)]">{hint}</span>}
    </label>
  );
}

function EditorCard({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-3 rounded-xl border border-[var(--admin-border)] bg-white p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-[var(--admin-text-muted)]">
        {title}
      </p>
      {children}
    </div>
  );
}

function ImagePicker({
  url,
  alt,
  onUrl,
  onAlt,
  onUpload,
}: {
  url: string;
  alt: string;
  onUrl: (url: string) => void;
  onAlt: (alt: string) => void;
  onUpload?: (file: File, onUrl: (url: string) => void) => void;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-3">
        <div className="flex h-16 w-24 flex-none items-center justify-center overflow-hidden rounded-lg border border-dashed border-[var(--admin-border)] bg-[var(--admin-bg)] text-[var(--admin-text-faint)]">
          {url ? (
            <img src={url} alt="" className="h-full w-full object-cover" />
          ) : (
            <ImageIcon size={20} />
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <label className="inline-flex cursor-pointer items-center rounded-lg border border-[var(--admin-border)] bg-white px-3 py-1.5 text-xs font-medium text-[var(--admin-text)] shadow-sm hover:bg-[var(--admin-bg)]">
            {url ? "Replace image" : "Upload image"}
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (file) onUpload?.(file, onUrl);
              }}
            />
          </label>
          {url && (
            <button
              type="button"
              onClick={() => onUrl("")}
              className="rounded-lg px-2 py-1.5 text-xs text-[var(--admin-text-muted)] hover:text-destructive"
            >
              Remove
            </button>
          )}
        </div>
      </div>
      <input
        className={inputClass}
        value={alt}
        onChange={(e) => onAlt(e.target.value)}
        placeholder="Describe the image (for screen readers). Also names the placeholder."
      />
    </div>
  );
}

/* ---------- case_section ---------- */

export function CaseSectionBlock({
  block,
  editable,
  sectionNumber,
  onChange,
  onUpload,
}: TemplateBlockProps) {
  const c = block.content;
  const eyebrow = str(c.eyebrow);
  const heading = str(c.heading);
  const body = str(c.body);
  const note = str(c.note);
  const imageUrl = str(c.image_url);
  const imageAlt = str(c.image_alt);
  const set = (patch: Record<string, unknown>) => onChange?.({ ...c, ...patch });

  if (editable) {
    return (
      <EditorCard title="Section">
        <div className="grid gap-3 sm:grid-cols-2">
          <FormField label="Label" hint='Small label next to the number, e.g. "Overview".'>
            <input
              className={inputClass}
              value={eyebrow}
              onChange={(e) => set({ eyebrow: e.target.value })}
            />
          </FormField>
          <FormField label="Heading">
            <input
              className={inputClass}
              value={heading}
              onChange={(e) => set({ heading: e.target.value })}
            />
          </FormField>
        </div>
        <FormField
          label="Text"
          hint={
            'Blank line = new paragraph. Start lines with "- " for a bullet list. Start a line with "## " for a small heading.'
          }
        >
          <textarea
            className={`${inputClass} min-h-28`}
            value={body}
            onChange={(e) => set({ body: e.target.value })}
          />
        </FormField>
        <FormField
          label="Side note (optional)"
          hint="Small text beside the main text. Not shown if an image is added."
        >
          <textarea
            className={`${inputClass} min-h-16`}
            value={note}
            onChange={(e) => set({ note: e.target.value })}
          />
        </FormField>
        <FormField label="Image beside the text (optional)">
          <ImagePicker
            url={imageUrl}
            alt={imageAlt}
            onUrl={(u) => set({ image_url: u })}
            onAlt={(a) => set({ image_alt: a })}
            onUpload={onUpload}
          />
        </FormField>
      </EditorCard>
    );
  }

  const hasSide = Boolean(imageUrl || note.trim());
  return (
    <section className="cs-section">
      <Eyebrow number={sectionNumber} label={eyebrow} />
      {heading && <h2 className="cs-heading">{heading}</h2>}
      {(body.trim() || hasSide) && (
        <div className="cs-cols">
          <div className="cs-text">
            <Paragraphs text={body} />
          </div>
          {imageUrl ? (
            <img className="cs-side-image" src={imageUrl} alt={imageAlt} loading="lazy" />
          ) : note.trim() ? (
            <div className="cs-note">
              <Paragraphs text={note} />
            </div>
          ) : null}
        </div>
      )}
    </section>
  );
}

/* ---------- case_steps ---------- */

interface Step {
  title: string;
  body: string;
}

export function CaseStepsBlock({ block, editable, sectionNumber, onChange }: TemplateBlockProps) {
  const c = block.content;
  const eyebrow = str(c.eyebrow);
  const heading = str(c.heading);
  const intro = str(c.intro);
  const steps: Step[] = Array.isArray(c.steps)
    ? (c.steps as Record<string, unknown>[]).map((s) => ({
        title: str(s.title),
        body: str(s.body),
      }))
    : [];
  const set = (patch: Record<string, unknown>) => onChange?.({ ...c, ...patch });
  const setSteps = (next: Step[]) => set({ steps: next });

  if (editable) {
    return (
      <EditorCard title="Steps">
        <div className="grid gap-3 sm:grid-cols-2">
          <FormField label="Label">
            <input
              className={inputClass}
              value={eyebrow}
              onChange={(e) => set({ eyebrow: e.target.value })}
            />
          </FormField>
          <FormField label="Heading">
            <input
              className={inputClass}
              value={heading}
              onChange={(e) => set({ heading: e.target.value })}
            />
          </FormField>
        </div>
        <FormField label="Intro text (optional)" hint="Shown under the heading, above the steps.">
          <textarea
            className={`${inputClass} min-h-16`}
            value={intro}
            onChange={(e) => set({ intro: e.target.value })}
          />
        </FormField>
        <div className="space-y-3">
          {steps.map((step, i) => (
            <div key={i} className="space-y-2 rounded-lg border border-[var(--admin-border)] p-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[var(--admin-text-muted)]">
                  Step {String(i + 1).padStart(2, "0")}
                </span>
                <button
                  type="button"
                  aria-label="Remove step"
                  onClick={() => setSteps(steps.filter((_, idx) => idx !== i))}
                  className="text-[var(--admin-text-faint)] hover:text-destructive"
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <input
                className={inputClass}
                placeholder="Step title"
                value={step.title}
                onChange={(e) =>
                  setSteps(steps.map((s, idx) => (idx === i ? { ...s, title: e.target.value } : s)))
                }
              />
              <textarea
                className={`${inputClass} min-h-16`}
                placeholder="2-3 lines on what you did"
                value={step.body}
                onChange={(e) =>
                  setSteps(steps.map((s, idx) => (idx === i ? { ...s, body: e.target.value } : s)))
                }
              />
            </div>
          ))}
          <button
            type="button"
            onClick={() => setSteps([...steps, { title: "", body: "" }])}
            className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-[var(--admin-border)] px-3 py-2 text-xs font-medium text-[var(--admin-text-muted)] hover:bg-[var(--admin-bg)]"
          >
            <Plus size={14} /> Add step
          </button>
        </div>
      </EditorCard>
    );
  }

  return (
    <section className="cs-section">
      <Eyebrow number={sectionNumber} label={eyebrow} />
      {heading && <h2 className="cs-heading">{heading}</h2>}
      {intro.trim() && (
        <div className="cs-cols">
          <div className="cs-text">
            <Paragraphs text={intro} />
          </div>
        </div>
      )}
      {steps.length > 0 && (
        <ol
          className="cs-steps"
          style={{ gridTemplateColumns: `repeat(${Math.min(steps.length, 6)}, minmax(0, 1fr))` }}
        >
          {steps.map((s, i) => (
            <li key={i}>
              <span className="cs-step-num">{String(i + 1).padStart(2, "0")}</span>
              <h3>{s.title}</h3>
              {s.body.trim() && <p>{s.body}</p>}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}

/* ---------- case_screens ---------- */

interface ScreenItem {
  url: string;
  alt: string;
  size: "full" | "half" | "third" | "quarter";
}

export function CaseScreensBlock({
  block,
  editable,
  sectionNumber,
  onChange,
  onUpload,
}: TemplateBlockProps) {
  const c = block.content;
  const eyebrow = str(c.eyebrow);
  const items: ScreenItem[] = Array.isArray(c.items)
    ? (c.items as Record<string, unknown>[]).map((it) => ({
        url: str(it.url),
        alt: str(it.alt),
        size: it.size === "half" || it.size === "third" || it.size === "quarter" ? it.size : "full",
      }))
    : [];
  const set = (patch: Record<string, unknown>) => onChange?.({ ...c, ...patch });
  const setItems = (next: ScreenItem[]) => set({ items: next });

  if (editable) {
    return (
      <EditorCard title="Screens">
        <FormField label="Label" hint='e.g. "Key screens".'>
          <input
            className={inputClass}
            value={eyebrow}
            onChange={(e) => set({ eyebrow: e.target.value })}
          />
        </FormField>
        <div className="space-y-3">
          {items.map((item, i) => (
            <div key={i} className="space-y-2 rounded-lg border border-[var(--admin-border)] p-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex gap-1 rounded-lg bg-[var(--admin-bg)] p-0.5 text-xs">
                  {(["full", "half", "third", "quarter"] as const).map((size) => (
                    <button
                      key={size}
                      type="button"
                      onClick={() =>
                        setItems(items.map((it, idx) => (idx === i ? { ...it, size } : it)))
                      }
                      className={`rounded-md px-2.5 py-1 font-medium ${
                        item.size === size
                          ? "bg-white text-[var(--admin-text)] shadow-sm"
                          : "text-[var(--admin-text-muted)]"
                      }`}
                    >
                      {size === "full"
                        ? "Full width"
                        : size === "half"
                          ? "Half width"
                          : "One third"}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  aria-label="Remove image"
                  onClick={() => setItems(items.filter((_, idx) => idx !== i))}
                  className="text-[var(--admin-text-faint)] hover:text-destructive"
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <ImagePicker
                url={item.url}
                alt={item.alt}
                onUrl={(u) =>
                  setItems(items.map((it, idx) => (idx === i ? { ...it, url: u } : it)))
                }
                onAlt={(a) =>
                  setItems(items.map((it, idx) => (idx === i ? { ...it, alt: a } : it)))
                }
                onUpload={onUpload}
              />
            </div>
          ))}
          <button
            type="button"
            onClick={() => setItems([...items, { url: "", alt: "", size: "full" }])}
            className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-[var(--admin-border)] px-3 py-2 text-xs font-medium text-[var(--admin-text-muted)] hover:bg-[var(--admin-bg)]"
          >
            <Plus size={14} /> Add image
          </button>
        </div>
      </EditorCard>
    );
  }

  return (
    <section className="cs-section">
      <Eyebrow number={sectionNumber} label={eyebrow} />
      {/* A block with only small screens (no full-width image) becomes a swipe row on phones. */}
      <div
        className={`cs-screens${items.length > 1 && items.every((it) => it.size !== "full") ? " cs-screens--swipe" : ""}`}
      >
        {items.map((item, i) =>
          item.url ? (
            <img
              key={i}
              className={`is-${item.size}`}
              src={item.url}
              alt={item.alt}
              loading="lazy"
            />
          ) : null,
        )}
      </div>
    </section>
  );
}

/* ---------- case_abstract ---------- */

/**
 * The abstract: a short summary of the whole case study, like a research paper, shown right under the
 * title so a reader can understand what it is about without reading the rest. Each line has a label
 * (Context, Problem, Approach, Outcome...) and one or two sentences. Use your own sentences from below.
 */
export function CaseAbstractBlock({ block, editable, onChange }: TemplateBlockProps) {
  const c = block.content;
  const items = Array.isArray(c.items)
    ? (c.items as Record<string, unknown>[]).map((it) => ({
        label: str(it.label),
        text: str(it.text),
      }))
    : [];
  const setItems = (next: { label: string; text: string }[]) => onChange?.({ ...c, items: next });

  if (editable) {
    return (
      <EditorCard title="Abstract">
        <p className="text-2xs text-[var(--admin-text-faint)]">
          A short summary of the whole case study, shown under the title. Three or four lines:
          Context, Problem, Approach, Outcome. Use your own sentences from the sections below, and
          leave a line out if you have nothing real to put in it.
        </p>
        <div className="space-y-3">
          {items.map((it, i) => (
            <div key={i} className="space-y-2 rounded-lg border border-[var(--admin-border)] p-3">
              <div className="flex items-center gap-2">
                <input
                  className={inputClass}
                  placeholder="Label, e.g. Problem"
                  value={it.label}
                  onChange={(e) =>
                    setItems(
                      items.map((x, idx) => (idx === i ? { ...x, label: e.target.value } : x)),
                    )
                  }
                />
                <button
                  type="button"
                  aria-label="Remove line"
                  onClick={() => setItems(items.filter((_, idx) => idx !== i))}
                  className="text-[var(--admin-text-faint)] hover:text-destructive"
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <textarea
                className={`${inputClass} min-h-16`}
                placeholder="One or two sentences"
                value={it.text}
                onChange={(e) =>
                  setItems(items.map((x, idx) => (idx === i ? { ...x, text: e.target.value } : x)))
                }
              />
            </div>
          ))}
          {items.length < 5 && (
            <button
              type="button"
              onClick={() => setItems([...items, { label: "", text: "" }])}
              className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-[var(--admin-border)] px-3 py-2 text-xs font-medium text-[var(--admin-text-muted)] hover:bg-[var(--admin-bg)]"
            >
              <Plus size={14} /> Add line
            </button>
          )}
        </div>
      </EditorCard>
    );
  }

  const shown = items.filter((it) => it.text.trim());
  if (shown.length === 0) return null;
  return (
    <section className="cs-abstract" aria-label="Abstract">
      <dl>
        {shown.map((it, i) => (
          <div key={i}>
            <dt>{it.label}</dt>
            <dd>{it.text}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
