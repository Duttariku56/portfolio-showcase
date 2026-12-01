import { seo } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { PfPage } from "@/components/pf/PfLayout";
import { issuerOf, useAchievements } from "@/components/pf/shared";
import type { Achievement } from "@/lib/achievementsUtils";

export const Route = createFileRoute("/achievements")({
  head: () =>
    seo({
      title: "Achievements",
      path: "/achievements",
      description: "Certificates and short courses from the Interaction Design Foundation.",
    }),
  component: AchievementsPage,
});

function FeaturedCertificate({ a }: { a: Achievement }) {
  const [imageFailed, setImageFailed] = useState(false);
  const showImage = a.image_url && !imageFailed;
  return (
    <div className="ach-feature">
      {showImage && (
        <div className="ach-feature-img">
          <img
            src={a.image_url ?? ""}
            alt={`${a.title} certificate`}
            loading="lazy"
            onError={() => setImageFailed(true)}
          />
        </div>
      )}
      <div>
        <h2>{a.title}</h2>
        <p>{[issuerOf(a), a.year].filter(Boolean).join(" · ")}</p>
        {a.url && (
          <a className="pill" href={a.url} target="_blank" rel="noreferrer">
            View certificate ↗
          </a>
        )}
      </div>
    </div>
  );
}

function AchievementsPage() {
  const { data: items = [], isLoading, isError } = useAchievements();
  const featured = items.find((a) => a.is_featured) ?? items[0];

  return (
    <PfPage>
      <section className="pagehero">
        <div className="wrap">
          <p className="eyebrow">Achievements</p>
          <h1>
            Still learning, <span className="mc">on purpose.</span>
          </h1>
          <p className="lede">
            Courses and certifications that keep my skills current.
            {items.length > 0 &&
              ` ${items.length} certificates, all from the Interaction Design Foundation.`}
          </p>
        </div>
      </section>

      {featured && (
        <section className="block soft">
          <div className="wrap reveal">
            <p className="eyebrow" style={{ marginBottom: 24 }}>
              Featured
            </p>
            <FeaturedCertificate a={featured} />
          </div>
        </section>
      )}

      <section className="block">
        <div className="wrap reveal">
          <h2>All certificates.</h2>
          {isLoading ? (
            <p className="eyebrow">Loading…</p>
          ) : isError ? (
            <p className="eyebrow">Could not load achievements. Please try again later.</p>
          ) : items.length === 0 ? (
            <p className="eyebrow">No achievements yet.</p>
          ) : (
            <ol className="ach-list">
              {items.map((a, i) => (
                <li key={a.id}>
                  <span className="n">{String(i + 1).padStart(2, "0")}</span>
                  <h3>{a.title}</h3>
                  <span className="i">{issuerOf(a)}</span>
                  <span className="y">{a.year}</span>
                  {a.url ? (
                    <a
                      className="u"
                      href={a.url}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`View certificate: ${a.title}`}
                    >
                      View ↗
                    </a>
                  ) : (
                    <span />
                  )}
                </li>
              ))}
            </ol>
          )}
        </div>
      </section>
    </PfPage>
  );
}
