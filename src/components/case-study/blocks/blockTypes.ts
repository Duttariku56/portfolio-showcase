export type BlockType =
  | "image"
  | "text"
  | "photo_grid"
  | "video"
  | "embed"
  | "prototype"
  | "section_header"
  | "callout"
  | "numbered_cards"
  | "insight_cards"
  | "case_section"
  | "case_steps"
  | "case_screens"
  | "case_abstract";

export interface Block {
  id: string;
  type: BlockType;
  content: Record<string, unknown>;
}

export const BLOCK_TYPES: BlockType[] = [
  "image",
  "text",
  "photo_grid",
  "video",
  "embed",
  "prototype",
  "section_header",
  "callout",
  "numbered_cards",
  "insight_cards",
  "case_section",
  "case_steps",
  "case_screens",
  "case_abstract",
];

/** The three block types that follow the case-study page template. They are numbered (01), (02)... in page order. */
export const TEMPLATE_BLOCK_TYPES: BlockType[] = ["case_section", "case_steps", "case_screens"];

export const BLOCK_TYPE_LABELS: Record<BlockType, string> = {
  image: "Image",
  text: "Text",
  photo_grid: "Photo Grid",
  video: "Video",
  embed: "Embed",
  prototype: "Prototype",
  section_header: "Section Header",
  callout: "Callout",
  numbered_cards: "Numbered Cards",
  insight_cards: "Insight Cards",
  case_section: "Section",
  case_steps: "Steps",
  case_screens: "Screens",
  case_abstract: "Abstract",
};

function newId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `block-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function createBlock(type: BlockType): Block {
  const defaults: Record<BlockType, Record<string, unknown>> = {
    image: { url: "", alt: "" },
    text: { text: "", heading: false },
    photo_grid: { images: [] },
    video: { url: "" },
    embed: { url: "" },
    prototype: { url: "" },
    section_header: { eyebrow: "", eyebrowColor: "#ff5a36", heading: "", subtext: "" },
    callout: { text: "" },
    numbered_cards: { cards: [] },
    insight_cards: { cards: [] },
    // Template blocks. See TemplateBlocks.tsx for how each field is used.
    case_section: { eyebrow: "", heading: "", body: "", note: "", image_url: "", image_alt: "" },
    case_steps: { eyebrow: "", heading: "", steps: [] },
    case_screens: { eyebrow: "", items: [] },
    case_abstract: { items: [] },
  };
  return { id: newId(), type, content: { ...defaults[type] } };
}

function asRecord(value: unknown): Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

/** Parses the case_studies.content_sections JSONB column into the new Block[] shape.
 *  Entries from the old (pre-block-editor) schema — content_block, gallery, metrics,
 *  process_steps, link_card, image_gallery, etc. — don't match a BlockType and are
 *  dropped; those case studies need rebuilding in the new editor. */
export function parseBlocks(raw: unknown): Block[] {
  if (!Array.isArray(raw)) return [];
  return raw.flatMap((item, index) => {
    const rec = asRecord(item);
    const type = rec.type;
    if (typeof type !== "string" || !BLOCK_TYPES.includes(type as BlockType)) return [];
    return [
      {
        id: typeof rec.id === "string" && rec.id ? rec.id : `block-${index}`,
        type: type as BlockType,
        content: asRecord(rec.content),
      },
    ];
  });
}

export function serializeBlocks(blocks: Block[]): Block[] {
  return blocks;
}

export function isBlockEmpty(block: Block): boolean {
  switch (block.type) {
    case "image":
      return !block.content.url;
    case "text":
      return !String(block.content.text ?? "").trim();
    case "photo_grid":
      return !Array.isArray(block.content.images) || block.content.images.length === 0;
    case "video":
    case "embed":
    case "prototype":
      return !block.content.url;
    case "section_header":
      return (
        !String(block.content.heading ?? "").trim() && !String(block.content.eyebrow ?? "").trim()
      );
    case "callout":
      return !String(block.content.text ?? "").trim();
    case "numbered_cards":
    case "insight_cards":
      return !Array.isArray(block.content.cards) || block.content.cards.length === 0;
    case "case_section":
      return (
        !String(block.content.heading ?? "").trim() &&
        !String(block.content.body ?? "").trim() &&
        !block.content.image_url
      );
    case "case_steps":
      return !Array.isArray(block.content.steps) || block.content.steps.length === 0;
    case "case_screens":
    case "case_abstract":
      return !Array.isArray(block.content.items) || block.content.items.length === 0;
    default:
      return true;
  }
}
