import { createFileRoute, Outlet } from "@tanstack/react-router";
import { AdminGate } from "@/components/AdminGate";

export const Route = createFileRoute("/admin/case-study")({
  component: CaseStudyLayout,
});

function CaseStudyLayout() {
  return (
    <AdminGate>
      <Outlet />
    </AdminGate>
  );
}
