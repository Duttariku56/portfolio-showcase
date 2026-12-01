import { createFileRoute, Outlet } from "@tanstack/react-router";
import { AdminGate } from "@/components/AdminGate";

export const Route = createFileRoute("/admin/work")({
  component: AdminWorkLayout,
});

function AdminWorkLayout() {
  return (
    <AdminGate>
      <Outlet />
    </AdminGate>
  );
}
