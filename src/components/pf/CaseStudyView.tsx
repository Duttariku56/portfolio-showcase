import type { CSSProperties } from "react";
import { Link } from "@tanstack/react-router";
import type { CaseStudyPage } from "@/data/caseStudyPages";

/** One case study in the 8-section format: cover band, metadata, jump bar, numbered sections, next case study. */
export function CaseStudyView({ page }: { page: CaseStudyPage }) {
  return (
    <>
      <section className="pagehero cs-hero" style={{ "--cs-tint": page.tint } as CSSProperties}>
        <div className="wrap">
          <Link className="cs-back" to="/work">
            ← All work
          </Link>
          <p className="eyebrow">{page.eyebrow}</p>
          <h1>{page.h1}</h1>
          <p className="lede">{page.tagline}</p>
          {page.meta.length > 0 && (
            <dl className="cs-meta">
              {page.meta.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          )}
          {page.cover && (
            <img
              className="cs-cover"
              src={page.cover.src}
              alt={page.cover.alt}
              width={page.cover.width}
              height={page.cover.height}
              fetchPriority="high"
              decoding="async"
            />
          )}
        </div>
      </section>

      {page.sections.length > 0 && (
        <nav className="cs-toc" aria-label="Case study sections">
          <div className="wrap">
            {page.sections.map((s, i) => (
              <a key={s.label} href={`#s${i + 1}`}>
                {s.label}
              </a>
            ))}
          </div>
        </nav>
      )}

      {page.sections.map((s, i) => (
        <section key={s.label} className="cs-sec reveal" id={`s${i + 1}`}>
          <div className="wrap cs-grid">
            <div className="cs-side">
              <span className="cs-n">{String(i + 1).padStart(2, "0")}</span>
              <span className="cs-l">{s.label}</span>
            </div>
            <div className="cs-main">
              <h2>{s.heading}</h2>
              {/* Trusted, authored markup from src/data/caseStudyPages.ts */}
              <div dangerouslySetInnerHTML={{ __html: s.html }} />
            </div>
          </div>
        </section>
      ))}

      {page.next && (
        <Link className="cs-next" to="/work/$slug" params={{ slug: page.next.slug }}>
          <div className="wrap">
            <span>Next case study</span>
            <strong>
              {page.next.title} <i aria-hidden="true">→</i>
            </strong>
          </div>
        </Link>
      )}
    </>
  );
}
