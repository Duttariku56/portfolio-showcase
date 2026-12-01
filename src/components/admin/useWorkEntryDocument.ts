import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import {
  caseStudyRowToDocument,
  type CaseStudyDocumentData,
} from "@/components/case-study/CaseStudyDocument";
import {
  legacyFromCaseStudyRow,
  resolveContentSections,
  type ContentSection,
} from "@/components/case-study/contentSections";
import { supabase } from "@/integrations/supabase/client";

export interface WorkEntryMeta {
  display_order: number;
  created_at: string;
  updated_at: string;
  sectionCount: number;
  hasLegacyContent: boolean;
  hasGallery: boolean;
  hasCover: boolean;
}

export interface WorkEntryNeighbor {
  id: string;
  title: string;
}

export function useWorkEntryDocument(id: string) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [document, setDocument] = useState<CaseStudyDocumentData | null>(null);
  const [isPublished, setIsPublished] = useState(false);
  const [publishBusy, setPublishBusy] = useState(false);
  const [isFeatured, setIsFeatured] = useState(false);
  const [slug, setSlug] = useState("");
  const [meta, setMeta] = useState<WorkEntryMeta | null>(null);
  const [contentSections, setContentSections] = useState<ContentSection[]>([]);
  const [neighbors, setNeighbors] = useState<{
    prev: WorkEntryNeighbor | null;
    next: WorkEntryNeighbor | null;
  }>({ prev: null, next: null });

  useEffect(() => {
    if (!id) {
      setLoading(false);
      setDocument(null);
      setError(null);
      setMeta(null);
      setContentSections([]);
      setNeighbors({ prev: null, next: null });
      return;
    }

    let cancelled = false;
    setLoading(true);
    setError(null);

    async function load() {
      const [entryResult, siblingsResult] = await Promise.all([
        supabase.from("case_studies").select("*").eq("id", id).maybeSingle(),
        supabase
          .from("case_studies")
          .select("id, title, display_order")
          .order("display_order", { ascending: true })
          .order("title", { ascending: true }),
      ]);

      if (cancelled) return;

      const { data, error: fetchError } = entryResult;

      if (fetchError || !data) {
        setError(fetchError?.message ?? "Work entry not found");
        setDocument(null);
        setMeta(null);
        setContentSections([]);
        setNeighbors({ prev: null, next: null });
        setLoading(false);
        return;
      }

      let categoryLabel = "";
      if (data.category_id) {
        const { data: cat } = await supabase
          .from("work_categories")
          .select("label")
          .eq("id", data.category_id)
          .maybeSingle();
        if (!cancelled) categoryLabel = cat?.label ?? "";
      }

      const sections = resolveContentSections(data.content_sections, {
        legacy: legacyFromCaseStudyRow(data),
        customFields: data.custom_fields,
      });
      const siblings = siblingsResult.data ?? [];
      const index = siblings.findIndex((row) => row.id === id);

      setDocument(caseStudyRowToDocument(data, categoryLabel));
      setIsPublished(data.is_published);
      setIsFeatured(data.is_featured);
      setSlug(data.slug);
      setContentSections(sections);
      setNeighbors({
        prev: index > 0 ? { id: siblings[index - 1].id, title: siblings[index - 1].title } : null,
        next:
          index >= 0 && index < siblings.length - 1
            ? { id: siblings[index + 1].id, title: siblings[index + 1].title }
            : null,
      });
      setMeta({
        display_order: data.display_order,
        created_at: data.created_at,
        updated_at: data.updated_at,
        sectionCount: sections.length,
        hasLegacyContent: Boolean(
          data.problem ||
          data.solution ||
          data.outcomes ||
          data.reflections ||
          (Array.isArray(data.process) && data.process.length > 0),
        ),
        hasGallery: (data.gallery_image_urls ?? []).length > 0,
        hasCover: Boolean(data.cover_image_url || data.hero_image_url),
      });
      setLoading(false);
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [id]);

  const setPublished = useCallback(
    async (published: boolean) => {
      if (!id) return;

      if (published && !document?.title.trim()) {
        toast.error("Add a project title before publishing");
        return;
      }

      setPublishBusy(true);
      setIsPublished(published);

      const { error } = await supabase
        .from("case_studies")
        .update({ is_published: published })
        .eq("id", id);

      setPublishBusy(false);

      if (error) {
        setIsPublished((current) => !current);
        toast.error(error.message);
        return;
      }

      toast.success(published ? "Published" : "Moved to drafts");
    },
    [id, document?.title],
  );

  return {
    loading,
    error,
    document,
    isPublished,
    isFeatured,
    slug,
    meta,
    contentSections,
    neighbors,
    publishBusy,
    setPublished,
  };
}
