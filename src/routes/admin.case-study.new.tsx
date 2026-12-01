import { createFileRoute } from "@tanstack/react-router";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { CaseStudyForm } from "@/components/CaseStudyForm";

export const Route = createFileRoute("/admin/case-study/new")({
  component: NewCaseStudyPage,
});

function NewCaseStudyPage() {
  return (
    <>
      <div className="mb-8">
        <AdminPageHeader
          title="New work entry"
          description="Start with a project title - your draft is saved once that's filled in. Changes auto-save as you go."
        />
      </div>
      <CaseStudyForm />
    </>
  );
}
