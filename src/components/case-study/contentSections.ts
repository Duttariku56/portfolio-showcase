import { parseCustomFields } from "@/components/case-study/customFields";

type SectionType =
  | "content_block"
  | "text"
  | "image"
  | "image_section"
  | "image_gallery"
  | "gallery"
  | "video"
  | "metrics"
  | "process_steps"
  | "link_card";

export type ContentSectionType = SectionType;

export interface ContentSection {
  id: string;
  type: SectionType;
  title?: string;
  is_hidden: boolean;
  data: Record<string, unknown>;
}

export interface LegacyCaseStudyContent {
  problem?: string | null;
  solution?: string | null;
  outcomes?: string | null;
  reflections?: string | null;
  process?: Array<{
    heading?: string;
    body?: string;
    image_url?: string;
    video_url?: string;
  }> | null;
  gallery_image_urls?: string[] | null;
}

const SECTION_TYPES = new Set<SectionType>([
  "content_block",
  "text",
  "image",
  "image_section",
  "image_gallery",
  "gallery",
  "video",
  "metrics",
  "process_steps",
  "link_card",
]);

export const SECTION_TYPE_LABELS: Record<ContentSectionType, string> = {
  content_block: "Section",
  text: "Text",
  image: "Image",
  image_section: "Visual Slide",
  image_gallery: "Image Gallery",
  gallery: "Gallery",
  video: "Video",
  metrics: "Metrics",
  process_steps: "Process Steps",
  link_card: "Link Card",
};

/** Primary section type for new content - no preset structure */
export const DEFAULT_SECTION_TYPE: ContentSectionType = "content_block";

export function asRecord(item: unknown): Record<string, unknown> | null {
  if (typeof item === "object" && item !== null && !Array.isArray(item)) {
    return item as Record<string, unknown>;
  }
  return null;
}

export function getString(record: Record<string, unknown>, key: string): string {
  const value = record[key];
  return typeof value === "string" ? value : "";
}

function getBoolean(record: Record<string, unknown>, key: string): boolean {
  const value = record[key];
  return typeof value === "boolean" ? value : false;
}

function getRecord(record: Record<string, unknown>, key: string): Record<string, unknown> {
  return asRecord(record[key]) ?? {};
}

export function getArray(record: Record<string, unknown>, key: string): unknown[] {
  const value = record[key];
  return Array.isArray(value) ? value : [];
}

export function parseContentSections(raw: unknown): ContentSection[] {
  if (!Array.isArray(raw)) return [];

  return raw.flatMap((item, index) => {
    const section = asRecord(item);
    if (!section) return [];

    const type = getString(section, "type");
    if (!SECTION_TYPES.has(type as SectionType)) return [];

    const id = getString(section, "id") || `section-${index}`;
    const title = getString(section, "title");

    return [
      {
        id,
        type: type as SectionType,
        title: title || undefined,
        is_hidden: getBoolean(section, "is_hidden"),
        data: getRecord(section, "data"),
      },
    ];
  });
}

export function createContentSection(
  type: ContentSectionType = DEFAULT_SECTION_TYPE,
  title = "",
): ContentSection {
  return {
    id: createSectionId(),
    type,
    title: title || undefined,
    is_hidden: false,
    data: defaultDataForType(type),
  };
}

export function duplicateContentSection(section: ContentSection): ContentSection {
  const label = section.title || SECTION_TYPE_LABELS[section.type];
  return {
    ...section,
    id: createSectionId(),
    title: `${label} Copy`,
    data: cloneData(section.data),
  };
}

/** Migrate legacy column-based content into dynamic sections (no fixed titles). */
export function migrateLegacyToContentSections(legacy: LegacyCaseStudyContent): ContentSection[] {
  const sections: ContentSection[] = [];

  const addBlock = (title: string, data: Record<string, unknown>) => {
    const body = getString(data, "body_markdown");
    const imageUrl = getString(data, "image_url");
    const videoUrl = getString(data, "video_url");
    const galleryImages = getArray(data, "gallery_images");
    const hasGallery = galleryImages.some((image) => getString(asRecord(image) ?? {}, "url"));

    if (!title.trim() && !body.trim() && !imageUrl && !videoUrl && !hasGallery) return;

    sections.push({
      id: createSectionId(),
      type: "content_block",
      title: title.trim() || undefined,
      is_hidden: false,
      data,
    });
  };

  for (const field of [legacy.problem, legacy.solution, legacy.outcomes, legacy.reflections]) {
    if (field?.trim()) {
      addBlock("", contentBlockData(field));
    }
  }

  for (const step of legacy.process ?? []) {
    addBlock(step.heading ?? "", {
      subtitle: "",
      body_markdown: step.body ?? "",
      image_url: step.image_url ?? "",
      video_url: step.video_url ?? "",
      image_alt: "",
      image_caption: "",
      gallery_images: [],
    });
  }

  const galleryUrls = (legacy.gallery_image_urls ?? []).filter(Boolean);
  if (galleryUrls.length > 0) {
    sections.push({
      id: createSectionId(),
      type: "image_gallery",
      is_hidden: false,
      data: {
        images: galleryUrls.map((url) => ({
          id: createSectionId(),
          url,
          alt: "",
          caption: "",
        })),
      },
    });
  }

  return sections;
}

/** Convert saved custom fields into content blocks (merged into the single page builder). */
export function migrateCustomFieldsToContentSections(raw: unknown): ContentSection[] {
  return parseCustomFields(raw).flatMap((field) => {
    const images = field.media.filter((m) => m.type === "image" && m.url.trim());
    const videos = field.media.filter((m) => m.type === "video" && m.url.trim());
    const hasText = field.title.trim() || field.subtitle.trim();

    if (!hasText && images.length === 0 && videos.length === 0) return [];

    const [firstImage, ...restImages] = images;
    const [firstVideo, ...restVideos] = videos;

    const blocks: ContentSection[] = [
      {
        id: createSectionId(),
        type: "content_block",
        title: field.title.trim() || undefined,
        is_hidden: false,
        data: {
          subtitle: field.subtitle.trim(),
          body_markdown: "",
          image_url: firstImage?.url ?? "",
          image_alt: "",
          image_caption: firstImage?.caption ?? "",
          video_url: firstVideo?.url ?? "",
          gallery_images: restImages.map((img) => ({
            url: img.url,
            alt: "",
            caption: img.caption ?? "",
          })),
        },
      },
    ];

    for (const video of restVideos) {
      blocks.push({
        id: createSectionId(),
        type: "content_block",
        title: video.caption?.trim() || undefined,
        is_hidden: false,
        data: {
          subtitle: "",
          body_markdown: "",
          image_url: "",
          image_alt: "",
          image_caption: "",
          video_url: video.url,
          gallery_images: [],
        },
      });
    }

    return blocks;
  });
}

export interface ResolveContentSectionsOptions {
  legacy?: LegacyCaseStudyContent | null;
  customFields?: unknown;
}

/** Resolve page blocks from stored sections, migrating custom fields or legacy content when needed. */
export function resolveContentSections(
  raw: unknown,
  options?: ResolveContentSectionsOptions,
): ContentSection[] {
  const parsed = parseContentSections(raw);
  const fromCustom = migrateCustomFieldsToContentSections(options?.customFields);

  if (parsed.length > 0) {
    return fromCustom.length > 0 ? [...parsed, ...fromCustom] : parsed;
  }
  if (fromCustom.length > 0) return fromCustom;
  if (!options?.legacy) return [];
  return migrateLegacyToContentSections(options.legacy);
}

export function legacyFromCaseStudyRow(data: {
  problem?: string | null;
  solution?: string | null;
  outcomes?: string | null;
  reflections?: string | null;
  process?: unknown;
  gallery_image_urls?: string[] | null;
}): LegacyCaseStudyContent {
  const process = Array.isArray(data.process)
    ? data.process.flatMap((item) => {
        const record = asRecord(item);
        if (!record) return [];
        return [
          {
            heading: getString(record, "heading") || undefined,
            body: getString(record, "body") || undefined,
            image_url: getString(record, "image_url") || undefined,
            video_url: getString(record, "video_url") || undefined,
          },
        ];
      })
    : [];

  return {
    problem: data.problem,
    solution: data.solution,
    outcomes: data.outcomes,
    reflections: data.reflections,
    process,
    gallery_image_urls: data.gallery_image_urls,
  };
}

function defaultDataForType(type: ContentSectionType): Record<string, unknown> {
  switch (type) {
    case "content_block":
      return contentBlockData();
    case "text":
      return textData("");
    case "image":
      return imageData();
    case "image_section":
      return imageSectionData();
    case "image_gallery":
      return imageGalleryData();
    case "gallery":
      return galleryData();
    case "video":
      return videoData();
    case "metrics":
      return metricsData();
    case "process_steps":
      return processStepsData();
    case "link_card":
      return linkCardData();
  }
}

function contentBlockData(body = "", subtitle = "") {
  return {
    subtitle,
    body_markdown: body,
    image_url: "",
    image_alt: "",
    image_caption: "",
    video_url: "",
    gallery_images: [] as Array<{ url: string; alt: string; caption: string }>,
  };
}

function textData(body = "") {
  return { body_markdown: body };
}

function imageData(url = "") {
  return { url, alt: "", caption: "" };
}

function imageSectionData(subtitle = "", intro = "") {
  return {
    subtitle,
    intro,
    images: [] as Array<{ url: string; alt: string; caption: string }>,
  };
}

export function createImageSection(title = "", subtitle = "", intro = ""): ContentSection {
  const section = createContentSection("image_section", title);
  section.data = imageSectionData(subtitle, intro);
  return section;
}

function imageGalleryData() {
  return {
    images: [] as Array<{ id: string; url: string; caption: string; alt: string }>,
  };
}

function galleryData(urls: string[] = []) {
  return {
    layout: "grid",
    images: urls.map((url) => ({
      url,
      alt: "",
      caption: "",
    })),
  };
}

function videoData() {
  return { url: "", poster_url: "", caption: "" };
}

function metricsData() {
  return {
    items: [{ value: "", label: "", description: "" }],
  };
}

function processStepsData(process: LegacyCaseStudyContent["process"] = []) {
  return {
    steps: (process ?? []).map((step) => ({
      heading: step?.heading ?? "",
      body_markdown: step?.body ?? "",
      image_url: step?.image_url ?? "",
      video_url: step?.video_url ?? "",
    })),
  };
}

function linkCardData(url = "") {
  return {
    url,
    title: "",
    description: "",
    image_url: "",
    label: "",
  };
}

function cloneData(data: Record<string, unknown>): Record<string, unknown> {
  return JSON.parse(JSON.stringify(data)) as Record<string, unknown>;
}

function createSectionId() {
  return `sec_${crypto.randomUUID()}`;
}

const EM_DASH = "\u2014";

export function normalizeEmDashText(value: string): string {
  if (!value.includes(EM_DASH)) return value;
  return value.replaceAll(EM_DASH, "-");
}

export function normalizeEmDashInSections(sections: ContentSection[]): ContentSection[] {
  const serialized = JSON.stringify(sections);
  if (!serialized.includes(EM_DASH)) return sections;
  return JSON.parse(serialized.replaceAll(EM_DASH, "-")) as ContentSection[];
}
