import { Link } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";

export interface WorkFeatureProject {
  id: string;
  slug: string;
  title: string;
  tagline: string | null;
  client: string | null;
  role: string | null;
  year: number | null;
  project_type: string | null;
  cover_image_url: string | null;
  /** Short marketing line shown on the Home featured card. */
  headline?: string;
  category_id: string | null;
  /** When set, links to this static URL instead of the /work/$slug Supabase-backed route. */
  href?: string;
}

/** Text-left, big-preview-right split — one case study told at a time.
 *  Used for the homepage's single auto-cycling feature and stacked
 *  vertically for the full /work list. */
export function WorkFeatureRow({ project: p }: { project: WorkFeatureProject }) {
  const ctaClassName =
    "mt-8 inline-flex items-center gap-2 rounded-full bg-foreground px-6 py-3 text-sm font-medium transition-opacity duration-200 ease-out hover:opacity-80 active:scale-[0.97]";
  const imageLinkClassName =
    "group block aspect-[4/3] w-full overflow-hidden rounded-2xl bg-muted md:aspect-[16/12]";
  const cover = p.cover_image_url && (
    <img
      src={p.cover_image_url}
      alt=""
      loading="lazy"
      className="h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.02]"
    />
  );

  return (
    <div className="grid items-center gap-12 md:grid-cols-2 md:gap-20">
      <div>
        <h3
          className="text-foreground"
          style={{
            fontWeight: 600,
            fontSize: "clamp(1.75rem, 3.2vw, 2.75rem)",
            lineHeight: 1.12,
            letterSpacing: "-0.01em",
          }}
        >
          {p.title}
        </h3>
        {p.tagline && (
          <p className="mt-5 max-w-md text-base leading-relaxed text-muted-foreground">
            {p.tagline}
          </p>
        )}

        {p.href ? (
          <a href={p.href} className={ctaClassName} style={{ color: "var(--background)" }}>
            View case study
            <ArrowUpRight size={15} />
          </a>
        ) : (
          <Link
            to="/work/$slug"
            params={{ slug: p.slug }}
            className={ctaClassName}
            style={{ color: "var(--background)" }}
          >
            View case study
            <ArrowUpRight size={15} />
          </Link>
        )}
      </div>

      {p.href ? (
        <a href={p.href} className={imageLinkClassName}>
          {cover}
        </a>
      ) : (
        <Link to="/work/$slug" params={{ slug: p.slug }} className={imageLinkClassName}>
          {cover}
        </Link>
      )}
    </div>
  );
}
