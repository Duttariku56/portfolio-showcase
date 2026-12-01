import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { seo, personJsonLd, breadcrumbJsonLd, SITE_URL } from "@/lib/seo";
import { SiteLayout } from "@/components/SiteLayout";
import { ContactCta } from "@/components/site/ContactCta";
import { splitTitle } from "@/data/staticCaseStudies";
import { CASE_STUDY_PAGES } from "@/data/caseStudyPages";
import { PfPage } from "@/components/pf/PfLayout";
import { CaseStudyView } from "@/components/pf/CaseStudyView";
import { ScrollProgressBar } from "@/components/motion/ScrollProgressBar";
import {
  CaseStudyDocument,
  caseStudyRowToDocument,
} from "@/components/case-study/CaseStudyDocument";

/**
 * /work/<slug>. Case studies defined in code come from src/data/caseStudyPages.ts (one design).
 * Any other published project is still loaded from Supabase and rendered with the CMS case-study template.
 */
export const Route = createFileRoute("/work/$slug")({
  loader: async ({ params }) => {
    const page = CASE_STUDY_PAGES.find((p) => p.slug === params.slug);
    if (page) return { page, cs: null, neighbors: { next: null } };

    const lookup = async () =>
      await supabase
        .from("case_studies")
        .select("*")
        .eq("slug", params.slug)
        .eq("is_published", true)
        .abortSignal(AbortSignal.timeout(8000))
        .maybeSingle()
        .retry(false);

    // With no database (not configured, or not reachable) the address cannot be a project here,
    // so show "not found". Errors the database itself returns still reach the error screen.
    const result = await lookup().catch(() => null);
    if (!result || result.status === 0) throw notFound();
    if (result.error) throw result.error;
    const cs = result.data;
    if (!cs) throw notFound();

    // "Next case study" = the following published project, wrapping to the first.
    const { data: all } = await supabase
      .from("case_studies")
      .select("slug,title,client,project_type,cover_image_url,display_order")
      .eq("is_published", true)
      .order("display_order", { ascending: true });
    const list = all ?? [];
    const idx = list.findIndex((x) => x.slug === params.slug);
    const nextRow = list.length > 1 && idx >= 0 ? list[(idx + 1) % list.length] : null;
    return { page: null, cs, neighbors: { next: nextRow } };
  },
  head: ({ loaderData, params }) => {
    const page = loaderData?.page;
    const cs = loaderData?.cs;
    const title = page?.title ?? cs?.title ?? params.slug;
    const description = page?.description ?? cs?.tagline ?? undefined;
    const image = page ? null : (cs?.cover_image_url ?? cs?.hero_image_url);
    return seo({
      title,
      description,
      path: `/work/${params.slug}`,
      image,
      type: "article",
      jsonLd: [
        {
          "@context": "https://schema.org",
          "@type": "CreativeWork",
          name: title,
          description,
          image: cs?.cover_image_url ?? undefined,
          ...(SITE_URL ? { url: `${SITE_URL}/work/${params.slug}` } : {}),
          author: { "@type": "Person", name: personJsonLd().name },
        },
        breadcrumbJsonLd([
          { name: "Home", path: "/" },
          { name: "Work", path: "/work" },
          { name: title, path: `/work/${params.slug}` },
        ]),
      ],
    });
  },
  component: CaseStudyRoute,
  notFoundComponent: CaseStudyNotFound,
  errorComponent: CaseStudyLoadError,
});

function CaseStudyNotFound() {
  return (
    <SiteLayout>
      <div className="max-w-3xl mx-auto px-6 py-32 text-center">
        <h1 className="text-3xl font-semibold mb-4">Case study not found</h1>
        <Link to="/work" className="underline text-sm">
          ← Back to work
        </Link>
      </div>
    </SiteLayout>
  );
}

function CaseStudyLoadError() {
  return (
    <SiteLayout>
      <div className="max-w-3xl mx-auto px-6 py-32 text-center">
        <p className="text-destructive text-sm mb-4">
          Something went wrong loading this project. Please try again in a moment.
        </p>
        <Link to="/work" className="underline text-sm">
          ← Back to work
        </Link>
      </div>
    </SiteLayout>
  );
}

function CaseStudyRoute() {
  const data = Route.useLoaderData();
  if (data.page) {
    return (
      <PfPage>
        <CaseStudyView page={data.page} />
      </PfPage>
    );
  }
  return <CmsCaseStudy cs={data.cs} next={data.neighbors.next} />;
}

type CmsData = NonNullable<ReturnType<typeof Route.useLoaderData>["cs"]>;
type CmsNext = {
  slug: string;
  title: string;
  client: string | null;
  project_type: string | null;
  cover_image_url: string | null;
} | null;

function CmsCaseStudy({ cs, next }: { cs: CmsData; next: CmsNext }) {
  const document = caseStudyRowToDocument(cs);
  const { short } = next ? splitTitle(next.title) : { short: "" };

  return (
    <SiteLayout>
      <ScrollProgressBar />
      <CaseStudyDocument data={document} variant="page" />

      {next && (
        <section className="cs-next">
          <p className="cs-next-label">Next case study</p>
          <Link to="/work/$slug" params={{ slug: next.slug }} className="cs-next-grid">
            <div className="cs-next-image">
              {next.cover_image_url && <img src={next.cover_image_url} alt="" loading="lazy" />}
            </div>
            <div className="cs-next-copy">
              <div>
                <h2>{short}</h2>
                <p className="cs-next-meta">
                  {[splitTitle(next.title).prefix || next.client, next.project_type]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </div>
              <span className="cs-next-cta">Next case study →</span>
            </div>
          </Link>
        </section>
      )}
      <div className="cs-back">
        <Link to="/work">← All work</Link>
      </div>
      <ContactCta />
    </SiteLayout>
  );
}
