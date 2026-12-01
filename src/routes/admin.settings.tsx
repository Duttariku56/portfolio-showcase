import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { AdminGate } from "@/components/AdminGate";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { SettingsList } from "@/components/admin/settings/SettingsList";
import { SettingsRow } from "@/components/admin/settings/SettingsRow";
import { SettingsSection } from "@/components/admin/settings/SettingsSection";
import { SettingsTabs } from "@/components/admin/settings/SettingsTabs";
import { supabase } from "@/integrations/supabase/client";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { uploadToBucket } from "@/lib/upload";
import { toast } from "sonner";
import {
  AtSign,
  Briefcase,
  FileText,
  Globe,
  ImageIcon,
  Instagram,
  Linkedin,
  MapPin,
  Type,
  Upload,
  User,
} from "lucide-react";

export const Route = createFileRoute("/admin/settings")({
  component: () => (
    <AdminGate>
      <SettingsPage />
    </AdminGate>
  ),
});

interface S {
  id?: string;
  name: string;
  headline: string;
  bio_short: string;
  bio_long: string;
  profile_photo_url: string;
  currently: string;
  email: string;
  location: string;
  linkedin_url: string;
  behance_url: string;
  instagram_url: string;
  resume_url: string;
}

const empty: S = {
  name: "",
  headline: "",
  bio_short: "",
  bio_long: "",
  profile_photo_url: "",
  currently: "",
  email: "",
  location: "",
  linkedin_url: "",
  behance_url: "",
  instagram_url: "",
  resume_url: "",
};

function SettingsPage() {
  const [s, setS] = useState<S>(empty);
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    supabase
      .from("site_settings")
      .select("*")
      .limit(1)
      .maybeSingle()
      .then(({ data }) => {
        if (data) {
          setS({
            id: data.id,
            name: data.name ?? "",
            headline: data.headline ?? "",
            bio_short: data.bio_short ?? "",
            bio_long: data.bio_long ?? "",
            profile_photo_url: data.profile_photo_url ?? "",
            currently: data.currently ?? "",
            email: data.email ?? "",
            location: data.location ?? "",
            linkedin_url: data.linkedin_url ?? "",
            behance_url: data.behance_url ?? "",
            instagram_url: data.instagram_url ?? "",
            resume_url: data.resume_url ?? "",
          });
        }
        setLoaded(true);
      });
  }, []);

  async function save() {
    setSaving(true);
    const { id, ...rest } = s;
    const res = id
      ? await supabase.from("site_settings").update(rest).eq("id", id)
      : await supabase.from("site_settings").insert(rest);
    setSaving(false);
    if (res.error) toast.error(res.error.message);
    else toast.success("Settings saved");
  }

  function set<K extends keyof S>(key: K, value: S[K]) {
    setS((prev) => ({ ...prev, [key]: value }));
  }

  function bind<K extends keyof S>(key: K) {
    return {
      value: s[key] as string,
      onChange: (e: { target: { value: string } }) => set(key, e.target.value as S[K]),
    };
  }

  async function uploadProfile(file: File) {
    try {
      const url = await uploadToBucket("portfolio-images", file);
      set("profile_photo_url", url);
      toast.success("Photo uploaded");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    }
  }

  async function persistResumeUrl(url: string) {
    const { id, ...rest } = s;
    if (id) {
      const { error } = await supabase
        .from("site_settings")
        .update({ resume_url: url })
        .eq("id", id);
      if (error) throw error;
      return;
    }
    const { data, error } = await supabase
      .from("site_settings")
      .insert({ ...rest, resume_url: url })
      .select("id")
      .single();
    if (error) throw error;
    if (data?.id) setS((prev) => ({ ...prev, id: data.id }));
  }

  async function uploadResume(file: File) {
    try {
      const url = await uploadToBucket("portfolio-images", file);
      set("resume_url", url);
      await persistResumeUrl(url);
      toast.success("Resume uploaded and saved");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    }
  }

  if (!loaded) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center text-sm text-[var(--admin-text-muted)]">
        Loading settings…
      </div>
    );
  }

  const profileTab = (
    <>
      <SettingsSection
        title="Identity"
        description="Your name and headline appear across the public portfolio."
      >
        <SettingsList>
          <SettingsRow
            icon={<User size={16} />}
            label="Name"
            description="Displayed in the site header and about page."
          >
            <Input {...bind("name")} placeholder="Your name" />
          </SettingsRow>
          <SettingsRow
            icon={<Type size={16} />}
            label="Headline"
            description="A short tagline under your name."
          >
            <Input {...bind("headline")} placeholder="Product designer, etc." />
          </SettingsRow>
          <SettingsRow
            icon={<Briefcase size={16} />}
            label="Currently"
            description="What you're working on right now."
          >
            <Input {...bind("currently")} placeholder="Designing at…" />
          </SettingsRow>
        </SettingsList>
      </SettingsSection>

      <SettingsSection
        title="Profile photo"
        description="Upload a portrait for your homepage and about section."
      >
        <div className="grid gap-4 sm:grid-cols-[140px_1fr]">
          <div className="overflow-hidden rounded-xl border border-[var(--admin-border)] bg-[var(--admin-bg)] shadow-sm">
            {s.profile_photo_url ? (
              <img src={s.profile_photo_url} alt="" className="aspect-[4/5] w-full object-cover" />
            ) : (
              <div className="flex aspect-[4/5] w-full items-center justify-center text-[var(--admin-text-faint)]">
                <ImageIcon size={28} />
              </div>
            )}
          </div>
          <SettingsList>
            <SettingsRow
              icon={<ImageIcon size={16} />}
              label="Photo URL"
              description="Paste a link or upload a new image."
              stacked
            >
              <div className="space-y-3">
                <Input {...bind("profile_photo_url")} placeholder="https://..." />
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[var(--admin-border)] bg-white px-3 py-2 text-sm font-medium text-[var(--admin-text)] shadow-sm transition hover:bg-[var(--admin-bg)]">
                  <Upload size={14} />
                  Upload image
                  <input
                    type="file"
                    className="hidden"
                    accept="image/*"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) uploadProfile(f);
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>
            </SettingsRow>
          </SettingsList>
        </div>
      </SettingsSection>
    </>
  );

  const aboutTab = (
    <>
      <SettingsSection
        title="About content"
        description="Control the short intro on your homepage and the full about page."
      >
        <SettingsList>
          <SettingsRow
            icon={<FileText size={16} />}
            label="Short bio"
            description="Shown on the homepage. Keep it concise."
            stacked
          >
            <Textarea rows={3} {...bind("bio_short")} placeholder="A brief introduction…" />
          </SettingsRow>
          <SettingsRow
            icon={<FileText size={16} />}
            label="Long bio"
            description="Full about page content. Markdown supported."
            stacked
          >
            <Textarea rows={8} {...bind("bio_long")} placeholder="Your full story…" />
          </SettingsRow>
        </SettingsList>
      </SettingsSection>
    </>
  );

  const linksTab = (
    <>
      <SettingsSection
        title="Contact"
        description="How visitors can reach you or see where you're based."
      >
        <SettingsList>
          <SettingsRow
            icon={<AtSign size={16} />}
            label="Email"
            description="Public contact email."
          >
            <Input {...bind("email")} type="email" placeholder="hello@example.com" />
          </SettingsRow>
          <SettingsRow
            icon={<MapPin size={16} />}
            label="Location"
            description="City or region shown on your site."
          >
            <Input {...bind("location")} placeholder="San Francisco, CA" />
          </SettingsRow>
        </SettingsList>
      </SettingsSection>

      <SettingsSection
        title="Social links"
        description="Connect your profiles so visitors can find you elsewhere."
      >
        <SettingsList>
          <SettingsRow icon={<Linkedin size={16} />} label="LinkedIn">
            <Input {...bind("linkedin_url")} placeholder="https://linkedin.com/in/…" />
          </SettingsRow>
          <SettingsRow icon={<Globe size={16} />} label="Behance">
            <Input {...bind("behance_url")} placeholder="https://behance.net/…" />
          </SettingsRow>
          <SettingsRow icon={<Instagram size={16} />} label="Instagram">
            <Input {...bind("instagram_url")} placeholder="https://instagram.com/…" />
          </SettingsRow>
        </SettingsList>
      </SettingsSection>

      <SettingsSection
        title="Resume"
        description="Upload a PDF or document. Saves automatically and appears on your About page."
      >
        <SettingsList>
          <SettingsRow
            icon={<FileText size={16} />}
            label="Resume file"
            description="PDF, DOC, or DOCX."
            stacked
          >
            <div className="space-y-3">
              <Input {...bind("resume_url")} placeholder="https://..." />
              <div className="flex flex-wrap items-center gap-3">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-[var(--admin-border)] bg-white px-3 py-2 text-sm font-medium text-[var(--admin-text)] shadow-sm transition hover:bg-[var(--admin-bg)]">
                  <Upload size={14} />
                  Upload resume
                  <input
                    type="file"
                    className="hidden"
                    accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) uploadResume(file);
                      e.target.value = "";
                    }}
                  />
                </label>
                {s.resume_url && (
                  <a
                    href={s.resume_url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-sm text-[var(--admin-primary)] hover:underline"
                  >
                    View current file
                  </a>
                )}
              </div>
            </div>
          </SettingsRow>
        </SettingsList>
      </SettingsSection>
    </>
  );

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-8">
        <AdminPageHeader
          title="Settings"
          description="Manage your public portfolio identity, about content, and contact details."
        />
      </div>

      <SettingsTabs
        defaultValue="profile"
        tabs={[
          { value: "profile", label: "Profile", content: profileTab },
          { value: "about", label: "About", content: aboutTab },
          { value: "links", label: "Links", content: linksTab },
        ]}
      />

      <div className="sticky bottom-20 z-10 mt-10 flex flex-col gap-3 rounded-xl border border-[var(--admin-border)] bg-white/95 px-4 py-3 shadow-lg shadow-gray-200/60 backdrop-blur-sm sm:flex-row sm:items-center sm:justify-between lg:bottom-4">
        <p className="text-sm text-[var(--admin-text-muted)]">
          Changes are saved to your live portfolio.
        </p>
        <Button
          onClick={save}
          disabled={saving}
          className="rounded-lg bg-[var(--admin-primary)] px-5 hover:bg-[var(--admin-primary-hover)]"
        >
          {saving ? "Saving…" : "Save changes"}
        </Button>
      </div>
    </div>
  );
}
