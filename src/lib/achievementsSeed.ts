import { IDF_CERTIFICATIONS } from "@/lib/achievementsCatalog";
import { supabase } from "@/integrations/supabase/client";

export async function importIdfCertifications(options?: { replace?: boolean }) {
  if (options?.replace) {
    const { error: deleteError } = await supabase
      .from("achievements")
      .delete()
      .neq("id", "00000000-0000-0000-0000-000000000000");
    if (deleteError) throw deleteError;
  }

  const { error } = await supabase.from("achievements").insert(IDF_CERTIFICATIONS);
  if (error) throw error;

  return IDF_CERTIFICATIONS.length;
}
