/** Normalizes a pasted URL into an embeddable iframe src, where possible. */
export function toEmbedSrc(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return "";

  const youtube = trimmed.match(
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([\w-]{6,})/,
  );
  if (youtube) return `https://www.youtube.com/embed/${youtube[1]}`;

  const vimeo = trimmed.match(/vimeo\.com\/(\d+)/);
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`;

  const figma = trimmed.match(/figma\.com\/(?:design|proto|file)\//);
  if (figma && !trimmed.includes("figma.com/embed")) {
    return `https://www.figma.com/embed?embed_host=share&url=${encodeURIComponent(trimmed)}`;
  }

  return trimmed;
}

export function isDirectVideoFile(url: string): boolean {
  return /\.(mp4|webm|ogg|mov)(\?.*)?$/i.test(url.trim());
}

export interface ParsedEmbed {
  /** Resolved iframe src. */
  src: string;
  /** width/height ratio declared by a pasted <iframe> snippet, or null when
   *  the input was a plain URL (renderer falls back to a fixed height). */
  ratio: number | null;
}

/** Accepts either a plain URL or a pasted <iframe> embed snippet (e.g. from
 *  Figma's "Copy embed code", Behance, CodePen, Loom) and resolves it to an
 *  iframe src + declared aspect ratio. Returns null when nothing usable can
 *  be extracted. */
export function parseEmbedInput(input: string): ParsedEmbed | null {
  const trimmed = input.trim();
  if (!trimmed) return null;

  const iframeMatch = trimmed.match(/<iframe[^>]*>/i);
  if (iframeMatch) {
    const tag = iframeMatch[0];
    const srcMatch = tag.match(/\bsrc\s*=\s*["']([^"']+)["']/i);
    if (!srcMatch?.[1]) return null;
    const width = Number(tag.match(/\bwidth\s*=\s*["']?(\d+)/i)?.[1]);
    const height = Number(tag.match(/\bheight\s*=\s*["']?(\d+)/i)?.[1]);
    return {
      src: srcMatch[1],
      ratio: width > 0 && height > 0 ? width / height : null,
    };
  }

  const candidate = /^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    new URL(candidate);
  } catch {
    return null;
  }
  return { src: toEmbedSrc(trimmed), ratio: null };
}
