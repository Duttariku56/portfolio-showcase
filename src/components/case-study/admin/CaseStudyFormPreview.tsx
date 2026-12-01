import { useMemo } from "react";
import { CaseStudyDocument } from "@/components/case-study/CaseStudyDocument";
import type { CaseStudyFormState } from "@/components/case-study/admin/caseStudyFormPersistence";
import { formStateToDocument } from "@/components/case-study/formStateToDocument";
import { adminCard } from "@/components/admin/adminStyles";
import { cn } from "@/lib/utils";
import { Eye } from "lucide-react";

export function CaseStudyFormPreview({
  form,
  categoryLabel = "",
  className,
  embedded = false,
}: {
  form: CaseStudyFormState;
  categoryLabel?: string;
  className?: string;
  embedded?: boolean;
}) {
  const document = useMemo(() => formStateToDocument(form, categoryLabel), [form, categoryLabel]);

  return (
    <div className={cn(!embedded && adminCard, "overflow-hidden", className)}>
      <div className="border-b border-[var(--admin-border)] bg-[var(--admin-bg)] px-4 py-2.5">
        <div className="flex items-center gap-2">
          <Eye size={14} className="text-[var(--admin-text-faint)]" />
          <p className="text-xs font-medium text-[var(--admin-text-muted)]">Live preview</p>
        </div>
        <p className="mt-0.5 text-2xs text-[var(--admin-text-faint)]">
          Updates as you edit - matches the public project page
        </p>
      </div>
      <div
        className={cn(
          "overflow-y-auto bg-white",
          embedded ? "max-h-[70vh]" : "max-h-[calc(100vh-10rem)] xl:sticky xl:top-24",
        )}
      >
        <CaseStudyDocument
          data={document}
          variant="page"
          emptyStateHint="Add a block from the panel on the left to get started."
        />
      </div>
    </div>
  );
}
