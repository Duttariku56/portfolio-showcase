-- Image gallery case study support: industry field + ensure metadata columns exist

ALTER TABLE public.case_studies
  ADD COLUMN IF NOT EXISTS industry text;

ALTER TABLE public.case_studies
  ADD COLUMN IF NOT EXISTS hidden_fields text[] NOT NULL DEFAULT '{}';

ALTER TABLE public.case_studies
  ADD COLUMN IF NOT EXISTS custom_fields jsonb NOT NULL DEFAULT '[]'::jsonb;

COMMENT ON COLUMN public.case_studies.industry IS 'Industry vertical (e.g. Healthcare, Fintech)';
COMMENT ON COLUMN public.case_studies.hidden_fields IS 'Public-page fields to hide (title, tagline, role, etc.)';
COMMENT ON COLUMN public.case_studies.custom_fields IS 'Legacy custom fields JSON; migrated into content_sections when present';
