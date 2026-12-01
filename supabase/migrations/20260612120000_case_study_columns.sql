-- Prerequisite columns (safe to re-run in Lovable SQL Editor)
ALTER TABLE public.case_studies
  ADD COLUMN IF NOT EXISTS industry text;

ALTER TABLE public.case_studies
  ADD COLUMN IF NOT EXISTS hidden_fields text[] NOT NULL DEFAULT '{}';

ALTER TABLE public.case_studies
  ADD COLUMN IF NOT EXISTS custom_fields jsonb NOT NULL DEFAULT '[]'::jsonb;

ALTER TABLE public.case_studies
  ADD COLUMN IF NOT EXISTS content_sections jsonb;

ALTER TABLE public.case_studies
  ADD COLUMN IF NOT EXISTS project_type text;

-- Case study rows are not included in this showcase copy.
