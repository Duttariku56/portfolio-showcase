ALTER TABLE public.achievements
  ADD COLUMN IF NOT EXISTS is_featured boolean NOT NULL DEFAULT false;

COMMENT ON COLUMN public.achievements.is_featured IS 'Highlight one certificate on the home page';
