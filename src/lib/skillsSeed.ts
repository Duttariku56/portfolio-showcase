import { RESUME_SKILLS } from "@/lib/skillsCatalog";
import { supabase } from "@/integrations/supabase/client";

export async function importResumeSkills(options?: { replace?: boolean }) {
  if (options?.replace) {
    const { error: deleteError } = await supabase
      .from("skills")
      .delete()
      .neq("id", "00000000-0000-0000-0000-000000000000");
    if (deleteError) throw deleteError;
  }

  const { error } = await supabase.from("skills").insert(RESUME_SKILLS);
  if (error) throw error;

  return RESUME_SKILLS.length;
}
