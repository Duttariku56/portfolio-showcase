import { createFileRoute, Link } from "@tanstack/react-router";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { CaseStudyForm } from "@/components/CaseStudyForm";
import { ArrowLeft } from "lucide-react";

export const Route = createFileRoute("/admin/work/$id/edit")({
  component: WorkEntryEditRoute,
});

function WorkEntryEditRoute() {
  const { id } = Route.useParams();

  return (
    <>
      <div className="mb-8">
        <AdminPageHeader
          title="Edit work entry"
          description="A project title is required. Changes save automatically once that's set."
          actions={
            <Link
              to="/admin/work/$id"
              params={{ id }}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--admin-text-muted)] transition hover:text-[var(--admin-text)]"
            >
              <ArrowLeft size={16} />
              Back to preview
            </Link>
          }
        />
      </div>
      <CaseStudyForm id={id} />
    </>
  );
}
