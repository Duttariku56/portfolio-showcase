import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSiteSettings } from "@/hooks/useSiteSettings";
import { fetchAchievements } from "@/lib/achievementsApi";
import type { Achievement } from "@/lib/achievementsUtils";

/** Neutral placeholder used wherever private case study material would appear. */
export function PrivateNotice() {
  return <p className="private-note">Case study details are private</p>;
}

interface Brand {
  name: string;
  href: string;
  src: string;
  width: number;
  height: number;
}

/** Client logos are not included in this copy. */
const BRANDS: Brand[] = [];

/** "Brands I've worked with" wall: logos only. Renders nothing while the list is empty. */
export function BrandsSection() {
  if (BRANDS.length === 0) return null;
  return (
    <section className="brands" id="brands">
      <div className="wrap">
        <h2 className="reveal">Brands I've worked with.</h2>
        <div className="logos">
          {BRANDS.map((b) => (
            <a key={b.name} className="logo logo-img reveal" href={b.href} aria-label={b.name}>
              <img src={b.src} alt={b.name} width={b.width} height={b.height} loading="lazy" />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Portrait from Admin -> Settings. Falls back to a plain block (no placeholder text) if there is no photo or it fails to load. */
export function Portrait() {
  const { data: s } = useSiteSettings();
  const [failed, setFailed] = useState(false);
  if (s?.profile_photo_url && !failed) {
    return (
      <div className="portrait portrait--photo">
        <img
          src={s.profile_photo_url}
          alt={s.name ?? "Portrait of Riku Moni Dutta"}
          loading="lazy"
          onError={() => setFailed(true)}
        />
      </div>
    );
  }
  return (
    <div className="portrait" aria-hidden="true">
      <span>RD</span>
    </div>
  );
}

/** Link to the resume PDF set in Admin -> Settings. Renders nothing until one is uploaded. */
export function ResumeLink() {
  const { data: s } = useSiteSettings();
  const url = s?.resume_url?.trim();
  if (!url) return null;
  return (
    <p className="resume">
      <a className="u" href={url} target="_blank" rel="noreferrer">
        Resume (PDF)
      </a>
    </p>
  );
}

/** All certificates from Admin -> Achievements (same data as the live Achievements page). */
export function useAchievements() {
  return useQuery({
    queryKey: ["achievements-public"],
    queryFn: fetchAchievements,
    staleTime: 60_000,
  });
}

/** "Interaction Design Foundation (IxDF)" -> "Interaction Design Foundation". */
export function issuerOf(a: Achievement) {
  return (a.subtitle ?? "").replace(/\s*\([^)]*\)\s*$/, "");
}

/** Certificates with a "View" link on each one. Falls back to the known IDF list until the data loads. */
export function CertificatesList() {
  const { data: items = [] } = useAchievements();
  if (items.length === 0) {
    return (
      <ul className="certs">
        {[
          "AI for Designers",
          "Accessibility: How to Design for All",
          "UX Management: Strategy and Tactics",
          "Visual Design: The Ultimate Guide",
          "Mobile UI Design",
        ].map((t) => (
          <li key={t}>
            <span>{t}</span>
            <span className="cert-m">
              <small>Interaction Design Foundation · 2024</small>
            </span>
          </li>
        ))}
      </ul>
    );
  }
  return (
    <ul className="certs">
      {items.map((a) => (
        <li key={a.id}>
          <span>{a.title}</span>
          <span className="cert-m">
            <small>{[issuerOf(a), a.year].filter(Boolean).join(" · ")}</small>
            {a.url && (
              <a
                className="u"
                href={a.url}
                target="_blank"
                rel="noreferrer"
                aria-label={`View certificate: ${a.title}`}
              >
                View ↗
              </a>
            )}
          </span>
        </li>
      ))}
    </ul>
  );
}
