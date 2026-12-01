-- Align the About page bio copy with the "3+ years" experience figure used
-- in the homepage hero (previously said "4+ years").
UPDATE public.site_settings
SET bio_long = replace(bio_long, '4+ years', '3+ years')
WHERE bio_long LIKE '%4+ years%';
