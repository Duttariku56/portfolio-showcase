import { Link } from "@tanstack/react-router";
import { BrandsSection, PrivateNotice } from "@/components/pf/shared";
import { CASE_STUDY_PAGES, WORK_TILES } from "@/data/caseStudyPages";
import { useCaseStudies } from "@/hooks/useCaseStudies";
import { TilePreview } from "@/components/pf/TilePreview";
import { TILE_PREVIEWS } from "@/data/tilePreviews";

/** Work page: header, a tile per case study (plus any CMS-only projects), and the brands wall. */
export function WorkBody() {
  const all = useCaseStudies();
  const known = new Set(CASE_STUDY_PAGES.map((p) => p.slug));
  const extra = all.filter((p) => !known.has(p.slug));

  return (
    <>
      <section className="pagehero">
        <div className="wrap">
          <p className="eyebrow">Work</p>
          <h1>
            Different problems. <span className="mc">Different ways of thinking.</span>
          </h1>
          <p className="lede">Case study details are private.</p>
        </div>
      </section>

      <section className="work pagework">
        <div className="wrap">
          <div className="grid">
            {WORK_TILES.map((t) => (
              <Link
                key={t.slug}
                className="tile reveal"
                to="/work/$slug"
                params={{ slug: t.slug }}
                data-cursor="View case study"
              >
                <div
                  className={`art${t.wide ? " art-wide" : ""}`}
                  style={t.bg ? { background: t.bg } : undefined}
                >
                  {t.img ? (
                    <img
                      src={t.img.src}
                      alt={t.img.alt}
                      width={t.img.width}
                      height={t.img.height}
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <PrivateNotice />
                  )}
                  {TILE_PREVIEWS[t.slug] && <TilePreview {...TILE_PREVIEWS[t.slug]} />}
                </div>
                <h3>{t.title}</h3>
                <p>{t.category}</p>
                <span className="go">View case study →</span>
              </Link>
            ))}
            {extra.map((p) => (
              <Link
                key={p.slug}
                className="tile reveal"
                to="/work/$slug"
                params={{ slug: p.slug }}
                data-cursor="View case study"
              >
                <div className="art">
                  {p.cover_image_url && (
                    <img src={p.cover_image_url} alt="" loading="lazy" decoding="async" />
                  )}
                </div>
                <h3>{p.title}</h3>
                <p>{[p.project_type, p.client].filter(Boolean).join(" · ")}</p>
                <span className="go">View case study →</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <BrandsSection />
    </>
  );
}
