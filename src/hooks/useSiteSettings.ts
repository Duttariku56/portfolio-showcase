import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface SiteSettings {
  name: string | null;
  headline: string | null;
  currently: string | null;
  location: string | null;
  profile_photo_url: string | null;
  email: string | null;
  resume_url: string | null;
  linkedin_url: string | null;
  behance_url: string | null;
  instagram_url: string | null;
}

/** Profile + links, edited in Admin -> Settings. One shared query for nav, footer, home and contact. */
export function useSiteSettings() {
  return useQuery({
    queryKey: ["site-settings"],
    queryFn: async (): Promise<SiteSettings | null> => {
      const { data } = await supabase
        .from("site_settings")
        .select(
          "name,headline,currently,location,profile_photo_url,email,resume_url,linkedin_url,behance_url,instagram_url",
        )
        .limit(1)
        .maybeSingle();
      return data;
    },
    staleTime: 60_000,
  });
}
