import { createFileRoute } from "@tanstack/react-router";
import { AdminGate } from "@/components/AdminGate";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { AdminResourceCard } from "@/components/admin/AdminResourceCard";
import { Image, Images } from "lucide-react";

export const Route = createFileRoute("/admin/media")({
  component: () => (
    <AdminGate>
      <MediaPage />
    </AdminGate>
  ),
});

function MediaPage() {
  return (
    <div className="space-y-8">
      <AdminPageHeader title="Media" description="Manage portfolio imagery and visual assets." />

      <section className="space-y-4">
        <div>
          <h2 className="text-md font-semibold text-[var(--admin-text)]">Libraries</h2>
          <p className="mt-1 text-sm text-[var(--admin-text-muted)]">
            Choose a media collection to manage.
          </p>
        </div>
        <div className="grid gap-3">
          <AdminResourceCard
            to="/admin/photos"
            title="Photos"
            description="Upload and publish photography for your gallery."
            icon={<Image size={18} />}
          />
          <AdminResourceCard
            to="/admin/hero-images"
            title="Hero images"
            description="Control the homepage carousel rotation and order."
            icon={<Images size={18} />}
          />
        </div>
      </section>
    </div>
  );
}
