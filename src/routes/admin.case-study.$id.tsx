import { createFileRoute, Navigate, useParams } from "@tanstack/react-router";

/** Legacy edit URL - redirects to the work editor */
export const Route = createFileRoute("/admin/case-study/$id")({
  component: CaseStudyEditRedirect,
});

function CaseStudyEditRedirect() {
  const { id } = useParams({ from: "/admin/case-study/$id" });
  return <Navigate to="/admin/work/$id/edit" params={{ id }} replace />;
}
