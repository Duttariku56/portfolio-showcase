import { useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { GripVertical, ImageIcon, Link2, Plus, Trash2, Upload, X } from "lucide-react";
import type { Block } from "@/components/case-study/blocks/blockTypes";
import {
  isDirectVideoFile,
  parseEmbedInput,
  toEmbedSrc,
} from "@/components/case-study/blocks/embedUtils";
import {
  CaseAbstractBlock,
  CaseScreensBlock,
  CaseSectionBlock,
  CaseStepsBlock,
} from "@/components/case-study/blocks/TemplateBlocks";
import { DURATION, EASE_OUT_QUIET, staggerContainer } from "@/lib/motion";
import { cn } from "@/lib/utils";

interface BlockRendererProps {
  block: Block;
  editable?: boolean;
  onChange?: (content: Record<string, unknown>) => void;
  onUpload?: (file: File, onUrl: (url: string) => void) => void;
  onDelete?: () => void;
  dragHandleProps?: Record<string, unknown>;
  /** Position among template blocks, for the "(01)" label. Set by BlockList. */
  sectionNumber?: number;
}

/** Thin wrapper adding hover-only edit chrome (drag handle + delete) that never
 *  affects the block's own box size — the content inside renders identically
 *  in edit and view mode. */
function EditableShell({
  editable,
  onDelete,
  dragHandleProps,
  children,
}: {
  editable?: boolean;
  onDelete?: () => void;
  dragHandleProps?: Record<string, unknown>;
  children: React.ReactNode;
}) {
  if (!editable) return <>{children}</>;
  return (
    <div className="group relative">
      {children}
      <div className="pointer-events-none absolute right-2 top-2 flex gap-1 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
        <button
          type="button"
          {...dragHandleProps}
          className="pointer-events-auto flex h-7 w-7 cursor-grab items-center justify-center rounded-md bg-white/90 text-foreground shadow active:cursor-grabbing focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--admin-primary)] focus-visible:ring-offset-1"
          title="Drag to reorder"
          aria-label="Drag to reorder"
        >
          <GripVertical size={14} />
        </button>
        {onDelete && (
          <button
            type="button"
            onClick={onDelete}
            className="pointer-events-auto flex h-7 w-7 items-center justify-center rounded-md bg-white/90 text-destructive shadow transition hover:bg-destructive hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--admin-primary)] focus-visible:ring-offset-1"
            title="Delete block"
            aria-label="Delete block"
          >
            <Trash2 size={14} />
          </button>
        )}
      </div>
    </div>
  );
}

function UrlPrompt({
  icon,
  label,
  multiline,
  defaultValue = "",
  validate,
  onSubmit,
  onCancel,
}: {
  icon: React.ReactNode;
  label: string;
  /** Use a textarea instead of a single-line input, for pasted embed code. */
  multiline?: boolean;
  defaultValue?: string;
  /** Returns an error message to show instead of submitting, or null if valid. */
  validate?: (value: string) => string | null;
  onSubmit: (value: string) => void;
  onCancel?: () => void;
}) {
  const [value, setValue] = useState(defaultValue);
  const [error, setError] = useState<string | null>(null);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const trimmed = value.trim();
        if (!trimmed) return;
        const message = validate?.(trimmed) ?? null;
        if (message) {
          setError(message);
          return;
        }
        setError(null);
        onSubmit(trimmed);
      }}
      className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border bg-muted/30 px-6 py-12 text-center"
    >
      <span className="text-muted-foreground">{icon}</span>
      <p className="text-sm text-muted-foreground">{label}</p>
      <div className="flex w-full max-w-md flex-col gap-2">
        {multiline ? (
          <textarea
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setError(null);
            }}
            placeholder="https://... or paste an <iframe> embed snippet"
            rows={5}
            className="w-full resize-y rounded-md border border-border bg-background px-3 py-2 text-left font-mono text-xs leading-relaxed focus:outline-none focus:ring-2 focus:ring-[var(--admin-primary)]"
          />
        ) : (
          <input
            type="url"
            value={value}
            onChange={(e) => {
              setValue(e.target.value);
              setError(null);
            }}
            placeholder="https://..."
            className="flex-1 rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--admin-primary)]"
          />
        )}
        {error && <p className="text-left text-xs text-destructive">{error}</p>}
        <div className="flex justify-end gap-2">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--admin-primary)] focus-visible:ring-offset-1"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            className="rounded-md bg-foreground px-3 py-2 text-sm font-medium text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--admin-primary)] focus-visible:ring-offset-1"
          >
            {multiline ? "Embed" : "Add"}
          </button>
        </div>
      </div>
    </form>
  );
}

function ImageBlock({ block, editable, onChange, onUpload }: BlockRendererProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const url = String(block.content.url ?? "");
  const alt = String(block.content.alt ?? "");

  if (!url) {
    if (!editable) return null;
    return (
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        className="flex w-full flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border bg-muted/30 px-6 py-16 text-center transition hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--admin-primary)] focus-visible:ring-offset-1"
      >
        <ImageIcon className="text-muted-foreground" size={28} />
        <p className="text-sm text-muted-foreground">Click to upload an image</p>
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file && onUpload) onUpload(file, (u) => onChange?.({ ...block.content, url: u }));
          }}
        />
      </button>
    );
  }

  return (
    <div className="group relative overflow-hidden">
      <img
        src={url}
        alt={alt}
        loading="lazy"
        decoding="async"
        className={cn(
          "w-full transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
          !editable && "group-hover:scale-[1.015]",
        )}
      />
      {editable && (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="absolute bottom-2 left-2 rounded-md bg-white/90 px-2.5 py-1.5 text-xs font-medium opacity-0 shadow transition-opacity hover:opacity-100 focus-visible:opacity-100 group-hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--admin-primary)] focus-visible:ring-offset-1"
        >
          Replace
        </button>
      )}
      {editable && (
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file && onUpload) onUpload(file, (u) => onChange?.({ ...block.content, url: u }));
          }}
        />
      )}
    </div>
  );
}

function TextBlock({ block, editable, onChange }: BlockRendererProps) {
  const text = String(block.content.text ?? "");
  const heading = Boolean(block.content.heading);
  const className = heading
    ? "text-3xl md:text-4xl font-semibold tracking-tight"
    : "text-base leading-relaxed text-foreground/90";

  if (!editable) {
    if (!text.trim()) return null;
    return heading ? (
      <h2 className={cn(className, "mx-auto max-w-[760px]")}>{text}</h2>
    ) : (
      <p className={cn(className, "mx-auto max-w-[760px] whitespace-pre-wrap")}>{text}</p>
    );
  }

  return (
    <div className="mx-auto max-w-[760px] space-y-2">
      <textarea
        value={text}
        onChange={(e) => onChange?.({ ...block.content, text: e.target.value })}
        placeholder={heading ? "Heading text..." : "Type here..."}
        rows={heading ? 1 : 4}
        className={cn(
          className,
          "w-full resize-none rounded-sm border-0 bg-transparent p-0 placeholder:text-muted-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--admin-primary)] focus-visible:ring-offset-1",
        )}
      />
      <button
        type="button"
        onClick={() => onChange?.({ ...block.content, heading: !heading })}
        className="text-xs font-medium text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--admin-primary)] focus-visible:ring-offset-1"
      >
        {heading ? "Switch to paragraph" : "Switch to heading"}
      </button>
    </div>
  );
}

function PhotoGridBlock({ block, editable, onChange, onUpload }: BlockRendererProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const images = Array.isArray(block.content.images)
    ? (block.content.images as Array<{ url: string; alt?: string }>)
    : [];

  function addImage(url: string) {
    onChange?.({ ...block.content, images: [...images, { url, alt: "" }] });
  }

  function removeImage(index: number) {
    onChange?.({ ...block.content, images: images.filter((_, i) => i !== index) });
  }

  const shouldReduceMotion = useReducedMotion();

  if (images.length === 0 && !editable) return null;

  const cellVariants = {
    hidden: { opacity: 0, y: shouldReduceMotion ? 0 : 14 },
    show: { opacity: 1, y: 0, transition: { duration: DURATION.md, ease: EASE_OUT_QUIET } },
  };

  return (
    <motion.div
      className="grid grid-cols-2 gap-2 sm:grid-cols-3"
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: "-60px" }}
      variants={staggerContainer(0.06, 0.05)}
    >
      {images.map((img, i) => (
        <motion.div
          key={i}
          variants={cellVariants}
          className="group/cell relative aspect-square overflow-hidden bg-muted"
        >
          <img
            src={img.url}
            alt={img.alt ?? ""}
            loading="lazy"
            decoding="async"
            className={cn(
              "h-full w-full object-cover transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
              !editable && "group-hover/cell:scale-[1.03]",
            )}
          />
          {editable && (
            <button
              type="button"
              onClick={() => removeImage(i)}
              className="absolute right-1 top-1 flex h-7 w-7 items-center justify-center rounded-md bg-white/90 text-destructive opacity-0 shadow transition-opacity group-hover/cell:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--admin-primary)] focus-visible:ring-offset-1"
            >
              <Trash2 size={13} />
            </button>
          )}
        </motion.div>
      ))}
      {editable && (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          className="flex aspect-square flex-col items-center justify-center gap-1 border border-dashed border-border bg-muted/30 text-muted-foreground transition hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--admin-primary)] focus-visible:ring-offset-1"
        >
          <Upload size={18} />
          <span className="text-xs">Add image</span>
        </button>
      )}
      {editable && (
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file && onUpload) onUpload(file, addImage);
          }}
        />
      )}
    </motion.div>
  );
}

function VideoBlock({ block, editable, onChange }: BlockRendererProps) {
  const url = String(block.content.url ?? "");

  if (!url) {
    if (!editable) return null;
    return (
      <UrlPrompt
        icon={<Upload size={24} />}
        label="Paste a YouTube/Vimeo link or a direct video file URL"
        onSubmit={(u) => onChange?.({ ...block.content, url: u })}
      />
    );
  }

  return (
    <div className="relative aspect-video w-full overflow-hidden bg-black">
      {isDirectVideoFile(url) ? (
        <video src={url} controls className="h-full w-full" />
      ) : (
        <iframe
          src={toEmbedSrc(url)}
          className="h-full w-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      )}
    </div>
  );
}

/** Two-step "paste → preview → add" flow (matches Behance's Embed Media
 *  dialog): paste a URL or <iframe> embed snippet, see it actually render,
 *  then optionally label it before it's added to the project. */
function EmbedComposer({
  icon,
  formTitle,
  pasteLabel,
  fallbackHeightClass,
  initialUrl = "",
  initialTitle = "",
  initialSubtext = "",
  onUrlVerified,
  onConfirm,
  onCancel,
}: {
  icon: React.ReactNode;
  formTitle: string;
  pasteLabel: string;
  fallbackHeightClass: string;
  initialUrl?: string;
  initialTitle?: string;
  initialSubtext?: string;
  /** Fired the moment the pasted input is confirmed parseable and the
   *  preview is shown - writes the url into the block right away so it
   *  survives even if the user never reaches the final "Add" button
   *  (e.g. they see the preview, are satisfied, and click away). Title
   *  and subtext are still only committed by the final confirm. */
  onUrlVerified: (url: string) => void;
  onConfirm: (data: { url: string; title: string; subtext: string }) => void;
  onCancel?: () => void;
}) {
  const [step, setStep] = useState<"paste" | "details">("paste");
  const [raw, setRaw] = useState(initialUrl);
  const [error, setError] = useState<string | null>(null);
  const [title, setTitle] = useState(initialTitle);
  const [subtext, setSubtext] = useState(initialSubtext);
  const parsed = parseEmbedInput(raw);

  if (step === "paste") {
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!raw.trim()) return;
          if (!parsed) {
            setError(
              "Couldn't read a link or embed code from that - paste a full URL or an <iframe> embed snippet.",
            );
            return;
          }
          setError(null);
          onUrlVerified(raw.trim());
          setStep("details");
        }}
        className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-border bg-muted/30 px-6 py-12 text-center"
      >
        <span className="text-muted-foreground">{icon}</span>
        <p className="text-sm text-muted-foreground">{pasteLabel}</p>
        <div className="flex w-full max-w-md flex-col gap-2">
          <textarea
            value={raw}
            onChange={(e) => {
              setRaw(e.target.value);
              setError(null);
            }}
            placeholder="https://... or paste an <iframe> embed snippet"
            rows={5}
            className="w-full resize-y rounded-md border border-border bg-background px-3 py-2 text-left font-mono text-xs leading-relaxed focus:outline-none focus:ring-2 focus:ring-[var(--admin-primary)]"
          />
          {error && <p className="text-left text-xs text-destructive">{error}</p>}
          <div className="flex justify-end gap-2">
            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--admin-primary)] focus-visible:ring-offset-1"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              className="rounded-md bg-foreground px-3 py-2 text-sm font-medium text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--admin-primary)] focus-visible:ring-offset-1"
            >
              Preview
            </button>
          </div>
        </div>
      </form>
    );
  }

  // step === "details" — parsed is guaranteed non-null here (checked before advancing)
  return (
    <div className="space-y-4 rounded-lg border border-border bg-muted/20 p-4">
      <div>
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          {formTitle} preview - does this look right?
        </p>
        <div
          className={cn(
            "relative w-full max-h-[900px] overflow-hidden border border-border bg-white",
            !parsed!.ratio && fallbackHeightClass,
          )}
          style={parsed!.ratio ? { aspectRatio: parsed!.ratio } : undefined}
        >
          <iframe
            src={parsed!.src}
            className="absolute inset-0 h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
          />
        </div>
      </div>

      <div className="space-y-3">
        <div className="space-y-1">
          <label className="text-xs font-medium text-foreground">Title (optional)</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Shown above the embed on the page"
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--admin-primary)]"
          />
        </div>
        <div className="space-y-1">
          <label className="text-xs font-medium text-foreground">Subtext (optional)</label>
          <input
            type="text"
            value={subtext}
            onChange={(e) => setSubtext(e.target.value)}
            placeholder="One line of context"
            className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--admin-primary)]"
          />
        </div>
      </div>

      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setStep("paste")}
          className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--admin-primary)] focus-visible:ring-offset-1"
        >
          Back
        </button>
        <div className="flex gap-2">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--admin-primary)] focus-visible:ring-offset-1"
            >
              Cancel
            </button>
          )}
          <button
            type="button"
            onClick={() =>
              onConfirm({ url: raw.trim(), title: title.trim(), subtext: subtext.trim() })
            }
            className="rounded-md bg-foreground px-3 py-2 text-sm font-medium text-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--admin-primary)] focus-visible:ring-offset-1"
          >
            Add {formTitle}
          </button>
        </div>
      </div>
    </div>
  );
}

/** Caption shown above an added embed/prototype when a title or subtext was set. */
function EmbedCaption({ title, subtext }: { title: string; subtext: string }) {
  if (!title && !subtext) return null;
  return (
    <div className="border-b border-border bg-muted/20 px-4 py-3">
      {title && <p className="text-sm font-medium text-foreground">{title}</p>}
      {subtext && <p className="mt-0.5 text-xs text-muted-foreground">{subtext}</p>}
    </div>
  );
}

function EmbedBlock({ block, editable, onChange }: BlockRendererProps) {
  const raw = String(block.content.url ?? "");
  const title = String(block.content.title ?? "");
  const subtext = String(block.content.subtext ?? "");
  const [composerOpen, setComposerOpen] = useState(!raw);
  const [hadContentAtOpen] = useState(Boolean(raw));
  const parsed = raw ? parseEmbedInput(raw) : null;

  if (composerOpen) {
    if (!editable) return null;
    return (
      <EmbedComposer
        icon={<Link2 size={24} />}
        formTitle="embed"
        pasteLabel="Paste a URL, or paste embed code (an <iframe> snippet from Figma, Behance, CodePen, YouTube, etc.)"
        fallbackHeightClass="h-[500px]"
        initialUrl={raw}
        initialTitle={title}
        initialSubtext={subtext}
        onUrlVerified={(url) => onChange?.({ ...block.content, url })}
        onConfirm={(data) => {
          onChange?.({ ...block.content, ...data });
          setComposerOpen(false);
        }}
        onCancel={hadContentAtOpen ? () => setComposerOpen(false) : undefined}
      />
    );
  }

  if (!parsed) {
    if (!editable) return null;
    return <BrokenEmbedNotice onFix={() => setComposerOpen(true)} />;
  }

  return (
    <div
      className={cn("group relative w-full overflow-hidden", editable && "border border-border")}
    >
      <EmbedCaption title={title} subtext={subtext} />
      <div
        className={cn(
          "relative",
          editable
            ? cn("w-full max-h-[900px]", !parsed.ratio && "h-[500px]")
            : "left-1/2 right-1/2 h-screen w-screen -mx-[50vw]",
        )}
        style={editable && parsed.ratio ? { aspectRatio: parsed.ratio } : undefined}
      >
        <iframe
          src={parsed.src}
          className="absolute inset-0 h-full w-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          allowFullScreen
        />
      </div>
      {editable && (
        <button
          type="button"
          onClick={() => setComposerOpen(true)}
          className="absolute bottom-2 left-2 rounded-md bg-white/90 px-2.5 py-1.5 text-xs font-medium opacity-0 shadow transition-opacity hover:opacity-100 focus-visible:opacity-100 group-hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--admin-primary)] focus-visible:ring-offset-1"
        >
          Edit
        </button>
      )}
    </div>
  );
}

function PrototypeBlock({ block, editable, onChange }: BlockRendererProps) {
  const raw = String(block.content.url ?? "");
  const title = String(block.content.title ?? "");
  const subtext = String(block.content.subtext ?? "");
  const [composerOpen, setComposerOpen] = useState(!raw);
  const [hadContentAtOpen] = useState(Boolean(raw));
  const parsed = raw ? parseEmbedInput(raw) : null;

  if (composerOpen) {
    if (!editable) return null;
    return (
      <EmbedComposer
        icon={<Link2 size={24} />}
        formTitle="prototype"
        pasteLabel="Paste a Figma prototype link, or its embed code"
        fallbackHeightClass="h-[720px]"
        initialUrl={raw}
        initialTitle={title}
        initialSubtext={subtext}
        onUrlVerified={(url) => onChange?.({ ...block.content, url })}
        onConfirm={(data) => {
          onChange?.({ ...block.content, ...data });
          setComposerOpen(false);
        }}
        onCancel={hadContentAtOpen ? () => setComposerOpen(false) : undefined}
      />
    );
  }

  if (!parsed) {
    if (!editable) return null;
    return <BrokenEmbedNotice onFix={() => setComposerOpen(true)} />;
  }

  return (
    <div
      className={cn("group relative w-full overflow-hidden", editable && "border border-border")}
    >
      <EmbedCaption title={title} subtext={subtext} />
      <div
        className={cn(
          "relative",
          editable
            ? cn("w-full max-h-[900px]", !parsed.ratio && "h-[720px]")
            : "left-1/2 right-1/2 h-screen w-screen -mx-[50vw]",
        )}
        style={editable && parsed.ratio ? { aspectRatio: parsed.ratio } : undefined}
      >
        <iframe
          src={parsed.src}
          className="absolute inset-0 h-full w-full"
          allow="fullscreen"
          allowFullScreen
        />
      </div>
      {editable && (
        <button
          type="button"
          onClick={() => setComposerOpen(true)}
          className="absolute bottom-2 left-2 rounded-md bg-white/90 px-2.5 py-1.5 text-xs font-medium opacity-0 shadow transition-opacity hover:opacity-100 focus-visible:opacity-100 group-hover:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--admin-primary)] focus-visible:ring-offset-1"
        >
          Edit
        </button>
      )}
    </div>
  );
}

/** Shown in edit mode when a stored embed's src can no longer be parsed
 *  (e.g. a legacy value from before embed-code paste was supported). */
function BrokenEmbedNotice({ onFix }: { onFix: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-destructive/40 bg-destructive/5 px-6 py-10 text-center">
      <p className="text-sm text-destructive">
        This embed couldn&apos;t be read - the saved link or code looks broken.
      </p>
      <button
        type="button"
        onClick={onFix}
        className="rounded-md border border-border bg-white px-3 py-1.5 text-xs font-medium shadow-sm hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--admin-primary)] focus-visible:ring-offset-1"
      >
        Fix it
      </button>
    </div>
  );
}

function SectionHeaderBlock({ block, editable, onChange }: BlockRendererProps) {
  const eyebrow = String(block.content.eyebrow ?? "");
  const eyebrowColor = String(block.content.eyebrowColor ?? "#ff5a36");
  const heading = String(block.content.heading ?? "");
  const subtext = String(block.content.subtext ?? "");

  if (!editable) {
    if (!eyebrow.trim() && !heading.trim() && !subtext.trim()) return null;
    return (
      <div className="mx-auto max-w-[760px] text-center">
        {eyebrow && (
          <p
            className="mb-3 text-[12px] font-semibold uppercase tracking-[0.14em]"
            style={{ color: eyebrowColor }}
          >
            {eyebrow}
          </p>
        )}
        {heading && (
          <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">{heading}</h2>
        )}
        {subtext && (
          <p className="mx-auto mt-3 max-w-xl text-base leading-relaxed text-muted-foreground">
            {subtext}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[760px] space-y-2 text-center">
      <div className="flex items-center justify-center gap-2">
        <input
          type="text"
          value={eyebrow}
          onChange={(e) => onChange?.({ ...block.content, eyebrow: e.target.value })}
          placeholder="EYEBROW LABEL"
          className="w-56 rounded-sm border-0 bg-transparent p-0 text-center text-[12px] font-semibold uppercase tracking-[0.14em] placeholder:text-muted-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--admin-primary)] focus-visible:ring-offset-1"
          style={{ color: eyebrowColor }}
        />
        <input
          type="color"
          value={eyebrowColor}
          onChange={(e) => onChange?.({ ...block.content, eyebrowColor: e.target.value })}
          className="h-5 w-5 cursor-pointer rounded border border-border p-0"
          title="Eyebrow color"
        />
      </div>
      <input
        type="text"
        value={heading}
        onChange={(e) => onChange?.({ ...block.content, heading: e.target.value })}
        placeholder="Section heading..."
        className="w-full rounded-sm border-0 bg-transparent p-0 text-center text-2xl font-semibold tracking-tight placeholder:text-muted-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--admin-primary)] focus-visible:ring-offset-1 md:text-3xl"
      />
      <textarea
        value={subtext}
        onChange={(e) => onChange?.({ ...block.content, subtext: e.target.value })}
        placeholder="Optional subtext..."
        rows={2}
        className="mx-auto w-full max-w-xl resize-none rounded-sm border-0 bg-transparent p-0 text-center text-base leading-relaxed text-muted-foreground placeholder:text-muted-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--admin-primary)] focus-visible:ring-offset-1"
      />
    </div>
  );
}

function CalloutBlock({ block, editable, onChange }: BlockRendererProps) {
  const text = String(block.content.text ?? "");

  if (!editable) {
    if (!text.trim()) return null;
    return (
      <div className="mx-auto max-w-[640px] rounded-lg border border-border bg-muted/30 px-6 py-5 text-center">
        <p className="whitespace-pre-wrap text-[15px] leading-relaxed text-foreground/90">{text}</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[640px] rounded-lg border border-border bg-muted/30 px-6 py-5">
      <textarea
        value={text}
        onChange={(e) => onChange?.({ ...block.content, text: e.target.value })}
        placeholder="Highlighted callout text..."
        rows={3}
        className="w-full resize-none rounded-sm border-0 bg-transparent p-0 text-center text-[15px] leading-relaxed placeholder:text-muted-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--admin-primary)] focus-visible:ring-offset-1"
      />
    </div>
  );
}

interface NumberedCard {
  title: string;
  description: string;
}

function NumberedCardsBlock({ block, editable, onChange }: BlockRendererProps) {
  const cards = Array.isArray(block.content.cards) ? (block.content.cards as NumberedCard[]) : [];

  function updateCard(i: number, patch: Partial<NumberedCard>) {
    const next = cards.map((c, idx) => (idx === i ? { ...c, ...patch } : c));
    onChange?.({ ...block.content, cards: next });
  }
  function addCard() {
    onChange?.({ ...block.content, cards: [...cards, { title: "", description: "" }] });
  }
  function removeCard(i: number) {
    onChange?.({ ...block.content, cards: cards.filter((_, idx) => idx !== i) });
  }

  if (!editable && cards.length === 0) return null;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {cards.map((c, i) => (
        <div
          key={i}
          className="group/card relative rounded-lg border border-border bg-muted/20 p-5"
        >
          <span
            className="mb-3 inline-flex h-7 w-7 items-center justify-center rounded-full text-[13px] font-semibold text-white"
            style={{ backgroundColor: "var(--accent, #ff5a36)" }}
          >
            {i + 1}
          </span>
          {editable ? (
            <>
              <input
                type="text"
                value={c.title}
                onChange={(e) => updateCard(i, { title: e.target.value })}
                placeholder="Title"
                className="mb-1 w-full rounded-sm border-0 bg-transparent p-0 text-[15px] font-semibold placeholder:text-muted-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--admin-primary)] focus-visible:ring-offset-1"
              />
              <textarea
                value={c.description}
                onChange={(e) => updateCard(i, { description: e.target.value })}
                placeholder="Description"
                rows={3}
                className="w-full resize-none rounded-sm border-0 bg-transparent p-0 text-[13px] leading-relaxed text-muted-foreground placeholder:text-muted-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--admin-primary)] focus-visible:ring-offset-1"
              />
              <button
                type="button"
                onClick={() => removeCard(i)}
                className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-md bg-white/90 text-destructive opacity-0 shadow transition-opacity group-hover/card:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--admin-primary)] focus-visible:ring-offset-1"
              >
                <X size={13} />
              </button>
            </>
          ) : (
            <>
              <p className="mb-1 text-[15px] font-semibold">{c.title}</p>
              <p className="text-[13px] leading-relaxed text-muted-foreground">{c.description}</p>
            </>
          )}
        </div>
      ))}
      {editable && (
        <button
          type="button"
          onClick={addCard}
          className="flex min-h-[140px] flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-border text-muted-foreground transition hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--admin-primary)] focus-visible:ring-offset-1"
        >
          <Plus size={18} />
          <span className="text-xs">Add card</span>
        </button>
      )}
    </div>
  );
}

interface InsightCard {
  color: string;
  title: string;
  description: string;
}

function InsightCardsBlock({ block, editable, onChange }: BlockRendererProps) {
  const cards = Array.isArray(block.content.cards) ? (block.content.cards as InsightCard[]) : [];

  function updateCard(i: number, patch: Partial<InsightCard>) {
    const next = cards.map((c, idx) => (idx === i ? { ...c, ...patch } : c));
    onChange?.({ ...block.content, cards: next });
  }
  function addCard() {
    onChange?.({
      ...block.content,
      cards: [...cards, { color: "#ff5a36", title: "", description: "" }],
    });
  }
  function removeCard(i: number) {
    onChange?.({ ...block.content, cards: cards.filter((_, idx) => idx !== i) });
  }

  if (!editable && cards.length === 0) return null;

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {cards.map((c, i) => (
        <div
          key={i}
          className="group/card relative rounded-lg border border-border bg-muted/20 p-5"
        >
          <div className="mb-3 flex items-center gap-2">
            <span
              className="inline-block h-2.5 w-2.5 flex-shrink-0 rounded-full"
              style={{ backgroundColor: c.color || "#ff5a36" }}
            />
            {editable && (
              <input
                type="color"
                value={c.color || "#ff5a36"}
                onChange={(e) => updateCard(i, { color: e.target.value })}
                className="h-5 w-5 cursor-pointer rounded border border-border p-0"
                title="Dot color"
              />
            )}
          </div>
          {editable ? (
            <>
              <input
                type="text"
                value={c.title}
                onChange={(e) => updateCard(i, { title: e.target.value })}
                placeholder="Title"
                className="mb-1 w-full rounded-sm border-0 bg-transparent p-0 text-[15px] font-semibold placeholder:text-muted-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--admin-primary)] focus-visible:ring-offset-1"
              />
              <textarea
                value={c.description}
                onChange={(e) => updateCard(i, { description: e.target.value })}
                placeholder="Description"
                rows={3}
                className="w-full resize-none rounded-sm border-0 bg-transparent p-0 text-[13px] leading-relaxed text-muted-foreground placeholder:text-muted-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--admin-primary)] focus-visible:ring-offset-1"
              />
              <button
                type="button"
                onClick={() => removeCard(i)}
                className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-md bg-white/90 text-destructive opacity-0 shadow transition-opacity group-hover/card:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--admin-primary)] focus-visible:ring-offset-1"
              >
                <X size={13} />
              </button>
            </>
          ) : (
            <>
              <p className="mb-1 text-[15px] font-semibold">{c.title}</p>
              <p className="text-[13px] leading-relaxed text-muted-foreground">{c.description}</p>
            </>
          )}
        </div>
      ))}
      {editable && (
        <button
          type="button"
          onClick={addCard}
          className="flex min-h-[140px] flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-border text-muted-foreground transition hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--admin-primary)] focus-visible:ring-offset-1"
        >
          <Plus size={18} />
          <span className="text-xs">Add card</span>
        </button>
      )}
    </div>
  );
}

export function BlockRenderer(props: BlockRendererProps) {
  const { block, editable, onDelete, dragHandleProps } = props;
  let content: React.ReactNode;
  switch (block.type) {
    case "image":
      content = <ImageBlock {...props} />;
      break;
    case "text":
      content = <TextBlock {...props} />;
      break;
    case "photo_grid":
      content = <PhotoGridBlock {...props} />;
      break;
    case "video":
      content = <VideoBlock {...props} />;
      break;
    case "embed":
      content = <EmbedBlock {...props} />;
      break;
    case "prototype":
      content = <PrototypeBlock {...props} />;
      break;
    case "section_header":
      content = <SectionHeaderBlock {...props} />;
      break;
    case "callout":
      content = <CalloutBlock {...props} />;
      break;
    case "numbered_cards":
      content = <NumberedCardsBlock {...props} />;
      break;
    case "insight_cards":
      content = <InsightCardsBlock {...props} />;
      break;
    case "case_section":
      content = <CaseSectionBlock {...props} />;
      break;
    case "case_steps":
      content = <CaseStepsBlock {...props} />;
      break;
    case "case_screens":
      content = <CaseScreensBlock {...props} />;
      break;
    case "case_abstract":
      content = <CaseAbstractBlock {...props} />;
      break;
    default:
      content = null;
  }

  return (
    <EditableShell editable={editable} onDelete={onDelete} dragHandleProps={dragHandleProps}>
      {content}
    </EditableShell>
  );
}
