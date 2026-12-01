import type { Achievement } from "@/lib/achievementsUtils";
import { normalizeAchievementUrl } from "@/lib/achievementsUtils";
import { supabase } from "@/integrations/supabase/client";

export type AchievementWriteInput = {
  title: string;
  subtitle?: string | null;
  description?: string | null;
  year?: number | null;
  tag?: string | null;
  url?: string | null;
  image_url?: string | null;
  display_order?: number;
  is_featured?: boolean;
};

export type AchievementWriteResult = {
  error: Error | null;
  urlColumnMissing: boolean;
  imageUrlColumnMissing: boolean;
};

function isMissingColumnError(
  error: { code?: string; message?: string } | null,
  column: string,
) {
  if (!error) return false;
  return (
    error.code === "PGRST204" ||
    error.code === "42703" ||
    (error.message?.includes(column) ?? false)
  );
}

function isMissingUrlColumnError(error: { code?: string; message?: string } | null) {
  return isMissingColumnError(error, "url");
}

function isMissingImageUrlColumnError(error: { code?: string; message?: string } | null) {
  return isMissingColumnError(error, "image_url");
}

export const IMAGE_URL_COLUMN_SQL = `ALTER TABLE public.achievements
  ADD COLUMN IF NOT EXISTS image_url text;`;

function isMissingFeaturedColumnError(error: { code?: string; message?: string } | null) {
  return isMissingColumnError(error, "is_featured");
}

export const FEATURED_COLUMN_SQL = `ALTER TABLE public.achievements
  ADD COLUMN IF NOT EXISTS is_featured boolean NOT NULL DEFAULT false;`;

/** Probe whether achievements.is_featured exists (remote DB may lag behind migrations). */
export async function checkFeaturedColumnAvailable(): Promise<boolean> {
  const { error } = await supabase.from("achievements").select("is_featured").limit(1);
  return !error;
}

function mapAchievementRow(row: Record<string, unknown>): Achievement {
  return {
    id: String(row.id),
    title: String(row.title),
    subtitle: typeof row.subtitle === "string" ? row.subtitle : null,
    description: typeof row.description === "string" ? row.description : null,
    year: typeof row.year === "number" ? row.year : null,
    tag: typeof row.tag === "string" ? row.tag : null,
    url: typeof row.url === "string" ? row.url : null,
    image_url: typeof row.image_url === "string" ? row.image_url : null,
    display_order: typeof row.display_order === "number" ? row.display_order : 0,
    is_featured: row.is_featured === true || row.is_featured === "true",
  };
}

const HOME_ACHIEVEMENT_LIMIT = 4;

function sortedAchievements(items: Achievement[]) {
  return [...items].sort((a, b) => a.display_order - b.display_order);
}

/**
 * Starred achievements for the home page, topped up with the next-best
 * items (certificates, then anything else) when there aren't enough
 * starred ones to fill the grid — a lone item otherwise leaves an
 * awkward empty column next to it.
 */
export function pickHomeFeaturedAchievements(
  items: Achievement[],
  limit = HOME_ACHIEVEMENT_LIMIT,
): Achievement[] {
  const sorted = sortedAchievements(items);
  const featured = sorted.filter((item) => item.is_featured);
  const result = featured.slice(0, limit);
  if (result.length >= limit) return result;

  const usedIds = new Set(result.map((item) => item.id));
  const certificates = sorted.filter(
    (item) => item.tag === "Certificate" && !usedIds.has(item.id),
  );
  for (const item of certificates) {
    if (result.length >= limit) break;
    result.push(item);
    usedIds.add(item.id);
  }

  const rest = sorted.filter((item) => !usedIds.has(item.id));
  for (const item of rest) {
    if (result.length >= limit) break;
    result.push(item);
    usedIds.add(item.id);
  }

  return result;
}

export async function fetchHomeFeaturedAchievements(
  limit = HOME_ACHIEVEMENT_LIMIT,
): Promise<Achievement[]> {
  const items = await fetchAchievements();
  return pickHomeFeaturedAchievements(items, limit);
}

/** @deprecated Use fetchHomeFeaturedAchievements */
export async function fetchFeaturedCertificates(
  limit = HOME_ACHIEVEMENT_LIMIT,
): Promise<Achievement[]> {
  return fetchHomeFeaturedAchievements(limit);
}

/** Toggle home-page featured flag for one achievement. */
export async function setFeaturedAchievement(
  id: string,
  featured: boolean,
): Promise<{ error: Error | null; featuredColumnMissing: boolean }> {
  const { error } = await supabase
    .from("achievements")
    .update({ is_featured: featured })
    .eq("id", id);

  if (!error) return { error: null, featuredColumnMissing: false };

  return {
    error: isMissingFeaturedColumnError(error) ? null : new Error(error.message),
    featuredColumnMissing: isMissingFeaturedColumnError(error),
  };
}

/** Public + admin read - uses select(*) so missing url column does not break the list. */
export async function fetchAchievements(): Promise<Achievement[]> {
  const { data, error } = await supabase
    .from("achievements")
    .select("*")
    .order("display_order", { ascending: true });

  if (error) throw error;
  return (data ?? []).map((row) => mapAchievementRow(row as Record<string, unknown>));
}

type OptionalColumns = { url: boolean; image_url: boolean };

function buildPayload(input: Partial<AchievementWriteInput>, optional: OptionalColumns) {
  const payload: Record<string, unknown> = {};

  if (input.title !== undefined) payload.title = input.title;
  if (input.subtitle !== undefined) payload.subtitle = input.subtitle ?? null;
  if (input.description !== undefined) payload.description = input.description ?? null;
  if (input.year !== undefined) payload.year = input.year ?? null;
  if (input.tag !== undefined) payload.tag = input.tag ?? null;
  if (input.display_order !== undefined) payload.display_order = input.display_order;
  if (input.is_featured !== undefined) payload.is_featured = input.is_featured;

  if (optional.url && input.url !== undefined) {
    payload.url =
      typeof input.url === "string" ? normalizeAchievementUrl(input.url) : input.url ?? null;
  }

  if (optional.image_url && input.image_url !== undefined) {
    payload.image_url =
      typeof input.image_url === "string" && input.image_url.trim()
        ? input.image_url.trim()
        : input.image_url ?? null;
  }

  return payload;
}

async function writeAchievement(
  input: Partial<AchievementWriteInput>,
  write: (payload: Record<string, unknown>) => Promise<{ error: { code?: string; message?: string } | null }>,
): Promise<AchievementWriteResult> {
  let optional: OptionalColumns = { url: true, image_url: true };
  let urlColumnMissing = false;
  let imageUrlColumnMissing = false;

  for (let attempt = 0; attempt < 4; attempt += 1) {
    const { error } = await write(buildPayload(input, optional));
    if (!error) {
      return { error: null, urlColumnMissing, imageUrlColumnMissing };
    }

    if (optional.url && isMissingUrlColumnError(error)) {
      optional = { ...optional, url: false };
      urlColumnMissing = Boolean(input.url?.trim());
      continue;
    }

    if (optional.image_url && isMissingImageUrlColumnError(error)) {
      optional = { ...optional, image_url: false };
      imageUrlColumnMissing = Boolean(input.image_url?.trim());
      continue;
    }

    return { error: new Error(error.message), urlColumnMissing, imageUrlColumnMissing };
  }

  return { error: null, urlColumnMissing, imageUrlColumnMissing };
}

export async function insertAchievement(input: AchievementWriteInput): Promise<AchievementWriteResult> {
  return writeAchievement(input, async (payload) => {
    const { error } = await supabase.from("achievements").insert(payload as never);
    return { error };
  });
}

export async function updateAchievement(
  id: string,
  input: Partial<AchievementWriteInput>,
): Promise<AchievementWriteResult> {
  return writeAchievement(input, async (payload) => {
    const { error } = await supabase.from("achievements").update(payload as never).eq("id", id);
    return { error };
  });
}
