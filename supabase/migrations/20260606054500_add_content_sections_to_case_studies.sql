ALTER TABLE public.case_studies
  ADD COLUMN IF NOT EXISTS content_sections jsonb DEFAULT NULL;
