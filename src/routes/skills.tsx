import { seo } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { PfPage } from "@/components/pf/PfLayout";
import { groupSkills, type Skill } from "@/lib/skillsUtils";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/skills")({
  head: () =>
    seo({
      title: "Skills",
      path: "/skills",
      description: "Design, research and systems skills, grouped by what they help me do.",
    }),
  component: SkillsPage,
});

/** Order of the category rows. Categories not listed here follow in the order they come from the CMS. */
const CATEGORY_ORDER = [
  "Design Tools",
  "UX Process",
  "Design Systems",
  "Research & Testing",
  "Core Strengths",
  "AI Tools & Vibe-Coding",
  "AI Design",
];

/** Display names that differ from the CMS category name. */
const CATEGORY_LABELS: Record<string, string> = {
  "AI Tools & Vibe-Coding": "AI tools I use",
};

/** "Research & Testing" -> "Research & testing". Keeps acronyms such as AI and UX. */
function sentenceCase(text: string) {
  return text
    .split(" ")
    .map((w, i) => (i === 0 || /^[A-Z]{2,}$/.test(w) ? w : w.toLowerCase()))
    .join(" ");
}

/** The four lines in the dark band. The last one is shown in the accent color. */
const APPROACH = ["Research-led.", "Systems thinking.", "Human-centred.", "Enterprise-ready."];

function SkillsPage() {
  const {
    data: skills = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["skills-public"],
    queryFn: async (): Promise<Skill[]> => {
      const { data, error } = await supabase
        .from("skills")
        .select("id,name,category,display_order")
        .order("display_order", { ascending: true })
        .abortSignal(AbortSignal.timeout(8000))
        .retry(false);
      if (error) throw error;
      return data ?? [];
    },
    // Show the unavailable message straight away instead of retrying behind "Loading".
    retry: false,
    networkMode: "always",
  });

  const rows = useMemo(() => {
    const rank = (c: string) => {
      const i = CATEGORY_ORDER.indexOf(c);
      return i === -1 ? CATEGORY_ORDER.length : i;
    };
    // Array.sort is stable, so unlisted categories keep their CMS order.
    return [...groupSkills(skills)].sort((a, b) => rank(a.category) - rank(b.category));
  }, [skills]);

  return (
    <PfPage>
      <section className="pagehero">
        <div className="wrap">
          <p className="eyebrow">Skills</p>
          <h1>
            The tools, <span className="mc">and the thinking behind them.</span>
          </h1>
          <p className="lede">The tools and methods I use most, grouped by what they help me do.</p>
        </div>
      </section>

      <section className="block">
        <div className="wrap reveal">
          {isError ? (
            <p className="eyebrow" role="status">
              Skills are unavailable. They load from a database, which could not be reached.
            </p>
          ) : isLoading ? (
            <p className="eyebrow">Loading skills…</p>
          ) : rows.length === 0 ? (
            <p className="eyebrow">Skills are being updated. Check back soon.</p>
          ) : (
            <ol className="skill-rows">
              {rows.map((g, i) => (
                <li key={g.category}>
                  <span className="n">{String(i + 1).padStart(2, "0")}</span>
                  <h2>{CATEGORY_LABELS[g.category] ?? sentenceCase(g.category)}</h2>
                  <p>{g.items.map((s) => s.name).join(" · ")}</p>
                </li>
              ))}
            </ol>
          )}
        </div>
      </section>

      <section className="approach-band">
        <div className="wrap reveal">
          <p className="eyebrow" style={{ color: "#8a90a6" }}>
            How I approach things
          </p>
          <ul>
            {APPROACH.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </div>
      </section>
    </PfPage>
  );
}
