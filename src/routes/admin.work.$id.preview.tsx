import { createFileRoute, Navigate, useParams } from "@tanstack/react-router";

/** Legacy preview URL - redirects to the work detail page */
export const Route = createFileRoute("/admin/work/$id/preview")({
  component: PreviewRedirect,
});

function PreviewRedirect() {
  const { id } = useParams({ from: "/admin/work/$id/preview" });
  return <Navigate to="/admin/work/$id" params={{ id }} replace />;
}
