import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { AdminGate } from "@/components/AdminGate";
import {
  OverviewActivityList,
  OverviewActivityTabs,
  type ActivityFilter,
  type ActivityItem,
} from "@/components/admin/overview/OverviewActivityList";
import { OverviewActionCard } from "@/components/admin/overview/OverviewActionCard";
import {
  OverviewInfoBanner,
  OverviewPromoBanner,
} from "@/components/admin/overview/OverviewInfoBanner";
import { type SetupTask } from "@/components/admin/overview/OverviewSetupCard";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { ArrowUpRight, Briefcase, FilePlus2, Image, Plus, Settings } from "lucide-react";

export const Route = createFileRoute("/admin/overview")({
  component: () => (
    <AdminGate>
      <OverviewPage />
    </AdminGate>
  ),
});

interface OverviewData {
  siteName: string;
  workTotal: number;
  workPublished: number;
  workDrafts: number;
  photos: number;
  hasSettings: boolean;
  recent: ActivityItem[];
}

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

function OverviewPage() {
  const [data, setData] = useState<OverviewData>({
    siteName: "",
    workTotal: 0,
    workPublished: 0,
    workDrafts: 0,
    photos: 0,
    hasSettings: false,
    recent: [],
  });
  const [loading, setLoading] = useState(true);
  const [activityFilter, setActivityFilter] = useState<ActivityFilter>("all");

  useEffect(() => {
    async function load() {
      const [settings, work, photos, recent] = await Promise.all([
        supabase.from("site_settings").select("name").limit(1).maybeSingle(),
        supabase.from("case_studies").select("id,is_published"),
        supabase.from("photos").select("id", { count: "exact", head: true }),
        supabase
          .from("case_studies")
          .select("id,title,slug,updated_at,is_published")
          .order("updated_at", { ascending: false })
          .limit(12),
      ]);

      const workRows = work.data ?? [];
      const published = workRows.filter((r) => r.is_published).length;

      setData({
        siteName: settings.data?.name?.trim() || "there",
        workTotal: workRows.length,
        workPublished: published,
        workDrafts: workRows.length - published,
        photos: photos.count ?? 0,
        hasSettings: Boolean(settings.data?.name?.trim()),
        recent: (recent.data ?? []) as ActivityItem[],
      });
      setLoading(false);
    }
    load();
  }, []);

  const setupTasks: SetupTask[] = useMemo(
    () => [
      {
        id: "settings",
        label: "Complete site settings",
        description: "Add your name and profile details",
        to: "/admin/settings",
        done: data.hasSettings,
      },
      {
        id: "work",
        label: "Add your first work entry",
        description: "Create a project or case study",
        to: "/admin/case-study/new",
        done: data.workTotal > 0,
      },
      {
        id: "publish",
        label: "Publish a project",
        description: "Make at least one entry live",
        to: "/admin/work",
        done: data.workPublished > 0,
      },
      {
        id: "photos",
        label: "Upload photography",
        description: "Add images to your gallery",
        to: "/admin/photos",
        done: data.photos > 0,
      },
    ],
    [data],
  );

  const allSetupDone = setupTasks.every((t) => t.done);
  const nextSetupTask = setupTasks.find((t) => !t.done);

  const filteredActivity = useMemo(() => {
    if (activityFilter === "published") {
      return data.recent.filter((item) => item.is_published);
    }
    if (activityFilter === "draft") {
      return data.recent.filter((item) => !item.is_published);
    }
    return data.recent;
  }, [data.recent, activityFilter]);

  const emptyMessages: Record<ActivityFilter, string> = {
    all: "No work entries yet. Create your first project to get started.",
    published: "No published projects yet.",
    draft: "No drafts right now.",
  };

  return (
    <div className="mx-auto max-w-3xl space-y-8">
      {/* Greeting - Alan-style large heading */}
      <header>
        <h1 className="text-3xl font-bold tracking-tight text-[var(--admin-text)] sm:text-4xl">
          {loading ? (
            "Hello!"
          ) : (
            <>
              {greeting()}, {data.siteName}!
            </>
          )}
        </h1>
      </header>

      {/* Quick actions - 3 centered icon tiles */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <OverviewActionCard to="/admin/case-study/new" icon={Plus} label="New work entry" />
        <OverviewActionCard to="/admin/work" icon={Briefcase} label="Work library" />
        <OverviewActionCard to="/admin/settings" icon={Settings} label="Site settings" />
      </div>

      {/* Info banner */}
      {!loading && !allSetupDone && nextSetupTask && (
        <OverviewInfoBanner ctaLabel="Continue setup" ctaTo={nextSetupTask.to}>
          <strong className="font-semibold">{nextSetupTask.label}.</strong>{" "}
          {nextSetupTask.description} - {setupTasks.filter((t) => t.done).length} of{" "}
          {setupTasks.length} setup steps complete.
        </OverviewInfoBanner>
      )}

      {!loading && allSetupDone && (
        <OverviewInfoBanner ctaLabel="Preview site" ctaTo="/" ctaExternal>
          Your portfolio is live with {data.workPublished} published{" "}
          {data.workPublished === 1 ? "project" : "projects"} and {data.photos}{" "}
          {data.photos === 1 ? "photo" : "photos"} in your gallery.
        </OverviewInfoBanner>
      )}

      {/* Promo / tip card */}
      {!loading && (
        <OverviewPromoBanner
          title={
            data.workDrafts > 0
              ? `You have ${data.workDrafts} draft${data.workDrafts === 1 ? "" : "s"} ready`
              : "Keep your portfolio fresh"
          }
          description={
            data.workDrafts > 0
              ? "Review and publish your draft projects so visitors can see your latest work."
              : "Add new case studies, update your about page, or upload recent photography."
          }
          ctaLabel={data.workDrafts > 0 ? "View drafts" : "Add new work"}
          ctaTo={data.workDrafts > 0 ? "/admin/work" : "/admin/case-study/new"}
        />
      )}

      {/* Tabbed activity list */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <OverviewActivityTabs active={activityFilter} onChange={setActivityFilter} />
          <Link
            to="/admin/work"
            className="mb-3 shrink-0 text-sm font-medium text-[var(--admin-primary)] hover:underline"
          >
            View all
          </Link>
        </div>

        <OverviewActivityList
          items={filteredActivity}
          loading={loading}
          emptyMessage={emptyMessages[activityFilter]}
        />

        {!loading && data.recent.length === 0 && (
          <div className="flex justify-center pt-2">
            <Button
              asChild
              className="rounded-full bg-[var(--admin-primary)] px-6 hover:bg-[var(--admin-primary-hover)]"
            >
              <Link to="/admin/case-study/new">
                <FilePlus2 size={16} />
                Create work entry
              </Link>
            </Button>
          </div>
        )}
      </section>

      {/* Secondary quick links */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Link
          to="/admin/media"
          className="rounded-xl border border-[var(--admin-border)] bg-white px-4 py-3 text-center text-sm font-medium text-[var(--admin-text-secondary)] shadow-sm transition hover:bg-[var(--admin-bg)]"
        >
          <Image size={16} className="mx-auto mb-2 text-[var(--admin-primary)]" />
          Media
        </Link>
        <Link
          to="/admin/photos"
          className="rounded-xl border border-[var(--admin-border)] bg-white px-4 py-3 text-center text-sm font-medium text-[var(--admin-text-secondary)] shadow-sm transition hover:bg-[var(--admin-bg)]"
        >
          <Image size={16} className="mx-auto mb-2 text-[var(--admin-primary)]" />
          Photos
        </Link>
        <Link
          to="/"
          target="_blank"
          className="rounded-xl border border-[var(--admin-border)] bg-white px-4 py-3 text-center text-sm font-medium text-[var(--admin-text-secondary)] shadow-sm transition hover:bg-[var(--admin-bg)]"
        >
          <ArrowUpRight size={16} className="mx-auto mb-2 text-[var(--admin-primary)]" />
          Live site
        </Link>
        <Link
          to="/admin/work-categories"
          className="rounded-xl border border-[var(--admin-border)] bg-white px-4 py-3 text-center text-sm font-medium text-[var(--admin-text-secondary)] shadow-sm transition hover:bg-[var(--admin-bg)]"
        >
          <Briefcase size={16} className="mx-auto mb-2 text-[var(--admin-primary)]" />
          Categories
        </Link>
      </div>
    </div>
  );
}
