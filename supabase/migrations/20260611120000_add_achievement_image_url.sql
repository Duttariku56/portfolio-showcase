ALTER TABLE public.achievements
  ADD COLUMN IF NOT EXISTS image_url text;

COMMENT ON COLUMN public.achievements.image_url IS 'Optional certificate or award image';
