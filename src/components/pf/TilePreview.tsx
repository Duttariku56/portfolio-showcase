import { useEffect, useRef } from "react";
import type { TilePreview as Preview } from "@/data/tilePreviews";

/**
 * Hover preview for a project tile. Render inside the tile's `.art`. The clip fades in over the cover and plays
 * while the tile is hovered or keyboard-focused, and pauses when it leaves. It loads only on first use, does
 * nothing on touch screens, and is skipped when the visitor prefers reduced motion. The video is decorative.
 */
export function TilePreview({ src, poster }: Preview) {
  const wrap = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const tile = wrap.current?.closest("a");
    const v = video.current;
    if (!tile || !v) return;
    const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!canHover || reduce) return;

    v.muted = true;
    const start = () => {
      const p = v.play();
      if (p && p.catch) p.catch(() => {});
    };
    const stop = () => {
      v.pause();
    };
    tile.addEventListener("pointerenter", start);
    tile.addEventListener("pointerleave", stop);
    tile.addEventListener("focus", start);
    tile.addEventListener("blur", stop);
    return () => {
      tile.removeEventListener("pointerenter", start);
      tile.removeEventListener("pointerleave", stop);
      tile.removeEventListener("focus", start);
      tile.removeEventListener("blur", stop);
    };
  }, []);

  return (
    <div className="art-preview" ref={wrap} aria-hidden="true">
      <div className="device">
        <video
          ref={video}
          muted
          loop
          playsInline
          preload="none"
          poster={poster}
          tabIndex={-1}
          width="540"
          height="1170"
        >
          <source src={src} type="video/mp4" />
        </video>
      </div>
    </div>
  );
}
