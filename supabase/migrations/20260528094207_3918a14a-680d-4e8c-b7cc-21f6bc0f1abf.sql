
-- skills
CREATE TABLE public.skills (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  category text,
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.skills TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.skills TO authenticated;
GRANT ALL ON public.skills TO service_role;
ALTER TABLE public.skills ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can read skills" ON public.skills FOR SELECT USING (true);
CREATE POLICY "Admins can insert skills" ON public.skills FOR INSERT TO authenticated WITH CHECK (has_role(auth.uid(),'admin'));
CREATE POLICY "Admins can update skills" ON public.skills FOR UPDATE TO authenticated USING (has_role(auth.uid(),'admin'));
CREATE POLICY "Admins can delete skills" ON public.skills FOR DELETE TO authenticated USING (has_role(auth.uid(),'admin'));

-- achievements
CREATE TABLE public.achievements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  subtitle text,
  description text,
  year integer,
  tag text,
  display_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.achievements TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.achievements TO authenticated;
GRANT ALL ON public.achievements TO service_role;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can read achievements" ON public.achievements FOR SELECT USING (true);
CREATE POLICY "Admins can insert achievements" ON public.achievements FOR INSERT TO authenticated WITH CHECK (has_role(auth.uid(),'admin'));
CREATE POLICY "Admins can update achievements" ON public.achievements FOR UPDATE TO authenticated USING (has_role(auth.uid(),'admin'));
CREATE POLICY "Admins can delete achievements" ON public.achievements FOR DELETE TO authenticated USING (has_role(auth.uid(),'admin'));

-- work_categories
CREATE TABLE public.work_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  label text NOT NULL,
  slug text NOT NULL UNIQUE,
  display_order integer NOT NULL DEFAULT 0,
  is_visible boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.work_categories TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.work_categories TO authenticated;
GRANT ALL ON public.work_categories TO service_role;
ALTER TABLE public.work_categories ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can read work categories" ON public.work_categories FOR SELECT USING (true);
CREATE POLICY "Admins can insert work categories" ON public.work_categories FOR INSERT TO authenticated WITH CHECK (has_role(auth.uid(),'admin'));
CREATE POLICY "Admins can update work categories" ON public.work_categories FOR UPDATE TO authenticated USING (has_role(auth.uid(),'admin'));
CREATE POLICY "Admins can delete work categories" ON public.work_categories FOR DELETE TO authenticated USING (has_role(auth.uid(),'admin'));

INSERT INTO public.work_categories (label, slug, display_order) VALUES
  ('Case Studies','case-studies',1),
  ('Sample','sample',2),
  ('Experiments','experiments',3),
  ('Visual','visual',4),
  ('UI Systems','ui-systems',5);

-- extend case_studies
ALTER TABLE public.case_studies
  ADD COLUMN IF NOT EXISTS category_id uuid REFERENCES public.work_categories(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS project_type text;

-- update pages: Resume -> About, Photography label -> Photos
UPDATE public.pages SET label='About', path='/about', slug='about' WHERE slug='resume' OR path='/resume';
UPDATE public.pages SET label='Photos' WHERE slug='photography' OR path='/photography';

-- seed some dummy skills/achievements (only if empty)
INSERT INTO public.skills (name, category, display_order)
SELECT * FROM (VALUES
  ('Product Design','Design',1),
  ('Interaction Design','Design',2),
  ('Design Systems','Design',3),
  ('Prototyping','Design',4),
  ('User Research','Research',5),
  ('Usability Testing','Research',6),
  ('Figma','Tools',7),
  ('Framer','Tools',8),
  ('HTML & CSS','Tools',9)
) AS v(name,category,display_order)
WHERE NOT EXISTS (SELECT 1 FROM public.skills);

-- Placeholder achievement rows from the original migration are not included.
