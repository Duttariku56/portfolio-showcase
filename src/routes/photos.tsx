import { seo } from "@/lib/seo";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { supabase } from "@/integrations/supabase/client";
import { SiteLayout } from "@/components/SiteLayout";
import { staggerContainer, revealVariants, DURATION, EASE_OUT_QUIET } from "@/lib/motion";
import { X } from "lucide-react";

export const Route = createFileRoute("/photos")({
  component: PhotosPage,
  head: () =>
    seo({ title: "Photos", path: "/photos", description: "Things I see when I'm not designing." }),
});

interface Photo {
  id: string;
  image_url: string;
  caption: string | null;
  location: string | null;
  taken_at: string | null;
}

function PhotosPage() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const shouldReduceMotion = useReducedMotion();
  const item = revealVariants(shouldReduceMotion);
  const { data: photos = [] } = useQuery({
    queryKey: ["photos-public"],
    queryFn: async (): Promise<Photo[]> => {
      const { data, error } = await supabase
        .from("photos")
        .select("id,image_url,caption,location,taken_at")
        .eq("is_published", true)
        .order("display_order", { ascending: true });
      if (error) throw error;
      return data ?? [];
    },
  });

  const { data: instagram } = useQuery({
    queryKey: ["instagram-link"],
    queryFn: async (): Promise<string | null> => {
      const { data, error } = await supabase
        .from("site_settings")
        .select("instagram_url")
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return data?.instagram_url ?? null;
    },
  });

  useEffect(() => {
    if (activeIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveIndex(null);
      if (e.key === "ArrowRight")
        setActiveIndex((i) => (i === null ? null : Math.min(photos.length - 1, i + 1)));
      if (e.key === "ArrowLeft") setActiveIndex((i) => (i === null ? null : Math.max(0, i - 1)));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeIndex, photos.length]);

  const active = activeIndex !== null ? photos[activeIndex] : null;

  return (
    <SiteLayout>
      <motion.section
        className="max-w-[1440px] mx-auto px-8 md:px-16 pt-12 md:pt-14 pb-10"
        initial="hidden"
        animate="show"
        variants={staggerContainer(0.09, 0.05)}
      >
        <motion.p
          variants={item}
          className="text-xs uppercase tracking-[0.18em] text-muted-foreground mb-4"
        >
          Photos
        </motion.p>
        <motion.h1
          variants={item}
          className="text-foreground"
          style={{ fontSize: "clamp(2rem, 5vw, 3.5rem)" }}
        >
          Things I see when I&apos;m not designing.
        </motion.h1>
        <motion.p variants={item} className="mt-6 max-w-3xl text-muted-foreground leading-relaxed">
          A visual journal of moments, textures, and places that shape how I observe details.
        </motion.p>
      </motion.section>

      <section className="max-w-[1440px] mx-auto px-8 md:px-16 pb-20 md:pb-28">
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-4 md:gap-6 [column-fill:_balance]">
          {photos.map((p, i) => (
            <button
              key={p.id}
              onClick={() => setActiveIndex(i)}
              className="block w-full mb-4 md:mb-6 break-inside-avoid overflow-hidden group"
            >
              <img
                src={p.image_url}
                alt={p.caption ?? p.location ?? "Photograph"}
                loading="lazy"
                className="w-full h-auto block transition-opacity group-hover:opacity-90"
              />
            </button>
          ))}
        </div>

        {instagram && (
          <div className="mt-16 md:mt-20 text-center">
            <a
              href={instagram}
              target="_blank"
              rel="noreferrer"
              className="inline-block text-foreground border-b border-accent pb-1 hover:opacity-80"
            >
              More on Instagram →
            </a>
          </div>
        )}
      </section>

      {/* Lightbox */}
      <AnimatePresence>
        {active && (
          <motion.div
            className="fixed inset-0 bg-foreground/95 z-50 flex flex-col items-center justify-center p-4 md:p-10"
            onClick={() => setActiveIndex(null)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{
              duration: shouldReduceMotion ? DURATION.xs : DURATION.md,
              ease: EASE_OUT_QUIET,
            }}
          >
            <button
              className="absolute top-6 right-6 text-background hover:text-accent"
              onClick={() => setActiveIndex(null)}
              aria-label="Close"
            >
              <X size={28} />
            </button>
            <img
              src={active.image_url}
              alt={active.caption ?? ""}
              className="max-h-[85vh] max-w-full object-contain"
              onClick={(e) => e.stopPropagation()}
            />
            {(active.caption || active.location) && (
              <div className="mt-4 text-center text-background/80 text-sm">
                {active.caption && <p>{active.caption}</p>}
                {active.location && <p className="text-background/60 mt-1">{active.location}</p>}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </SiteLayout>
  );
}
