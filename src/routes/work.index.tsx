import { seo } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";
import { PfPage } from "@/components/pf/PfLayout";
import { WorkBody } from "@/components/pf/WorkBody";

export const Route = createFileRoute("/work/")({
  component: WorkPage,
  head: () =>
    seo({
      title: "Work",
      path: "/work",
      image: "/pf/share/work.jpg",
      description:
        "Case study details are private.",
    }),
});

function WorkPage() {
  return (
    <PfPage>
      <WorkBody />
    </PfPage>
  );
}
