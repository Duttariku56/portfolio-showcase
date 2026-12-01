import { seo, personJsonLd } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";
import { PfPage } from "@/components/pf/PfLayout";
import { HomeBody } from "@/components/pf/HomeBody";

export const Route = createFileRoute("/")({
  head: () =>
    seo({
      path: "/",
      image: "/pf/share/home.jpg",
      description:
        "Riku Moni Dutta is a Product Designer with 3+ years in healthcare, insurance and B2B. Experience and contact.",
      jsonLd: personJsonLd(),
    }),
  component: Index,
});

/** Home: hero loop, how I think, the way I work, selected work, brands, why me, about and contact. */
function Index() {
  return (
    <PfPage variant="home">
      <HomeBody />
    </PfPage>
  );
}
