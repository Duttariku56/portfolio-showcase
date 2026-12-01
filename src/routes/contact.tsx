import { seo } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";
import { PfPage } from "@/components/pf/PfLayout";
import { ContactBody } from "@/components/pf/ContactBody";

export const Route = createFileRoute("/contact")({
  head: () =>
    seo({
      title: "Contact",
      path: "/contact",
      image: "/pf/share/contact.jpg",
      description:
        "Hiring a product designer or starting a project? Send a message to Riku Moni Dutta.",
    }),
  component: ContactPage,
});

function ContactPage() {
  return (
    <PfPage>
      <ContactBody />
    </PfPage>
  );
}
