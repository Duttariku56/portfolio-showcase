export interface CustomFieldMedia {
  type: "image" | "video";
  url: string;
  caption?: string;
}

export interface CustomField {
  title: string;
  subtitle: string;
  media: CustomFieldMedia[];
}

function asRecord(item: unknown): Record<string, unknown> | null {
  if (typeof item === "object" && item !== null && !Array.isArray(item)) {
    return item as Record<string, unknown>;
  }
  return null;
}

function getString(record: Record<string, unknown>, key: string): string {
  const value = record[key];
  return typeof value === "string" ? value : "";
}

function parseMediaItem(item: unknown): CustomFieldMedia | null {
  const record = asRecord(item);
  if (!record) return null;

  const url = getString(record, "url");
  if (!url) return null;

  const typeRaw = getString(record, "type");
  const type: CustomFieldMedia["type"] = typeRaw === "video" ? "video" : "image";
  const caption = getString(record, "caption");

  return { type, url, caption: caption || undefined };
}

/** Parse DB JSON, migrating legacy label/value rows. */
export function parseCustomFields(raw: unknown): CustomField[] {
  if (!Array.isArray(raw)) return [];

  return raw.flatMap((item) => {
    const record = asRecord(item);
    if (!record) return [];

    const legacyLabel = getString(record, "label");
    const legacyValue = getString(record, "value");
    const title = getString(record, "title") || legacyLabel;
    const subtitle = getString(record, "subtitle") || legacyValue;

    const media = getArray(record, "media")
      .map(parseMediaItem)
      .filter((m): m is CustomFieldMedia => m !== null);

    if (!title.trim() && !subtitle.trim() && media.length === 0) return [];

    return [{ title, subtitle, media }];
  });
}

function getArray(record: Record<string, unknown>, key: string): unknown[] {
  const value = record[key];
  return Array.isArray(value) ? value : [];
}

export function createEmptyCustomField(): CustomField {
  return { title: "", subtitle: "", media: [] };
}

export function serializeCustomFields(fields: CustomField[]): CustomField[] {
  return fields
    .map((field) => ({
      title: field.title.trim(),
      subtitle: field.subtitle.trim(),
      media: field.media
        .map((item) => ({
          type: item.type,
          url: item.url.trim(),
          caption: item.caption?.trim() || undefined,
        }))
        .filter((item) => item.url),
    }))
    .filter((field) => field.title || field.subtitle || field.media.length > 0);
}

export function customFieldHasContent(field: CustomField): boolean {
  return Boolean(
    field.title.trim() || field.subtitle.trim() || field.media.some((m) => m.url.trim()),
  );
}
