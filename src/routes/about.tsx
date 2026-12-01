import { seo, personJsonLd } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";
import { PfPage } from "@/components/pf/PfLayout";
import { AboutBody } from "@/components/pf/AboutBody";

export const Route = createFileRoute("/about")({
  head: () =>
    seo({
      title: "About",
      path: "/about",
      image: "/pf/share/about.jpg",
      jsonLd: personJsonLd(),
      description:
        "Product Designer with 3+ years in healthcare, insurance and B2B. Experience at Livwell Asia, Spark Eighteen and Escale Solutions, education and certificates.",
    }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <PfPage>
      <AboutBody />
    </PfPage>
  );
}
