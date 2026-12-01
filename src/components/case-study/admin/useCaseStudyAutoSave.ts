import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import {
  buildCaseStudyPayload,
  formSnapshot,
  hasCaseStudyTitle,
  type CaseStudyFormState,
} from "@/components/case-study/admin/caseStudyFormPersistence";
import { toast } from "sonner";

export type AutoSaveStatus = "idle" | "needs_title" | "unsaved" | "saving" | "saved" | "error";

const AUTO_SAVE_DELAY_MS = 1500;

export function useCaseStudyAutoSave({
  routeId,
  f,
  loading,
  onHydrated,
}: {
  routeId?: string;
  f: CaseStudyFormState;
  loading: boolean;
  onHydrated?: () => void;
}) {
  const navigate = useNavigate();
  const [entryId, setEntryId] = useState<string | undefined>(routeId);
  const [status, setStatus] = useState<AutoSaveStatus>(routeId ? "idle" : "needs_title");
  const lastSaved = useRef("");
  const hydrated = useRef(false);
  const saveInFlight = useRef(false);
  const saveQueued = useRef(false);

  useEffect(() => {
    if (routeId) setEntryId(routeId);
  }, [routeId]);

  const markHydrated = useCallback(
    (state: CaseStudyFormState) => {
      lastSaved.current = formSnapshot(state);
      hydrated.current = true;
      setStatus(hasCaseStudyTitle(state) ? "saved" : "needs_title");
      onHydrated?.();
    },
    [onHydrated],
  );

  const persist = useCallback(
    async (options?: { publish?: boolean; silent?: boolean }) => {
      if (!hasCaseStudyTitle(f)) {
        if (!options?.silent) {
          toast.error("Add a project title before saving");
        }
        setStatus("needs_title");
        return false;
      }

      const id = entryId ?? routeId;

      if (saveInFlight.current) {
        saveQueued.current = true;
        return false;
      }

      saveInFlight.current = true;
      setStatus("saving");

      const payload = buildCaseStudyPayload(f, { publish: options?.publish });

      if (!id) {
        const { data, error } = await supabase
          .from("case_studies")
          .insert(payload)
          .select("id")
          .single();

        saveInFlight.current = false;

        if (error || !data) {
          setStatus("error");
          if (!options?.silent) toast.error(error?.message ?? "Could not save draft");
          return false;
        }

        setEntryId(data.id);
        lastSaved.current = formSnapshot(f);
        setStatus("saved");
        navigate({
          to: "/admin/work/$id/edit",
          params: { id: data.id },
          replace: true,
        });

        if (!options?.silent) {
          toast.success(options?.publish ? "Published" : "Draft saved");
        }

        if (saveQueued.current) {
          saveQueued.current = false;
          void persist({ ...options, silent: true });
        }

        return true;
      }

      const { error } = await supabase.from("case_studies").update(payload).eq("id", id);

      saveInFlight.current = false;

      if (error) {
        setStatus("error");
        if (!options?.silent) toast.error(error.message);
        return false;
      }

      lastSaved.current = formSnapshot(f);
      setStatus("saved");
      if (!options?.silent && options?.publish) {
        toast.success("Published");
      } else if (!options?.silent && options?.publish === false) {
        toast.success("Saved");
      }

      if (saveQueued.current) {
        saveQueued.current = false;
        void persist({ ...options, silent: true });
      }

      return true;
    },
    [entryId, routeId, f, navigate],
  );

  useEffect(() => {
    const id = entryId ?? routeId;
    if (loading || !hydrated.current) return;

    if (!hasCaseStudyTitle(f)) {
      setStatus("needs_title");
      return;
    }

    const snapshot = formSnapshot(f);
    if (snapshot === lastSaved.current) return;

    setStatus("unsaved");
    const timer = window.setTimeout(() => {
      void persist({ silent: true });
    }, AUTO_SAVE_DELAY_MS);

    return () => window.clearTimeout(timer);
  }, [f, entryId, routeId, loading, persist]);

  return {
    entryId: entryId ?? routeId,
    status,
    persist,
    markHydrated,
    isBootstrapping: false,
    hasTitle: hasCaseStudyTitle(f),
  };
}

export function autoSaveStatusLabel(status: AutoSaveStatus) {
  switch (status) {
    case "saving":
      return "Saving…";
    case "saved":
      return "All changes saved";
    case "unsaved":
      return "Unsaved changes";
    case "needs_title":
      return "Title required to save";
    case "error":
      return "Save failed";
    default:
      return "";
  }
}
