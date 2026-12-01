import { createFileRoute } from "@tanstack/react-router";
import { WorkEntryDetailPage } from "@/components/admin/WorkEntryDetailPage";

export const Route = createFileRoute("/admin/work/$id/")({
  component: WorkEntryDetailRoute,
});

function WorkEntryDetailRoute() {
  const { id } = Route.useParams();
  return <WorkEntryDetailPage id={id} />;
}
