/**
 * Hover previews for project tiles: a short muted loop that plays inside a phone frame
 * when the tile is hovered or focused. Add a project here once it has a clip (about 1 MB or less, 5 to 20 seconds,
 * screen recording cropped to the phone screen). Projects without an entry simply keep their cover image.
 * Files live in public/pf/video/.
 */
export interface TilePreview {
  src: string;
  poster: string;
}

export const TILE_PREVIEWS: Record<string, TilePreview> = {};

/** Home page videos: the hero loop and the last step of the pinned story. Empty in this copy. */
export const HOME_VIDEOS: { hero?: TilePreview; story?: TilePreview } = {};
