CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

CREATE TABLE public.pages (
  id uuid PRIMARY KEY DEFAULT uuid_generate_v4(),
  slug text UNIQUE NOT NULL,
  label text NOT NULL,
  path text NOT NULL,
  is_visible boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.pages TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.pages TO authenticated;
GRANT ALL ON public.pages TO service_role;

ALTER TABLE public.pages ENABLE ROW LEVEL SECURITY;

CREATE TRIGGER pages_updated_at
  BEFORE UPDATE ON public.pages
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE POLICY "Anyone can read pages"
  ON public.pages FOR SELECT
  USING (true);

CREATE POLICY "Admins can insert pages"
  ON public.pages FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can update pages"
  ON public.pages FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can delete pages"
  ON public.pages FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

INSERT INTO public.pages (slug, label, path, is_visible, sort_order) VALUES
  ('home', 'Home', '/', true, 1),
  ('work', 'Work', '/work', true, 2),
  ('skills', 'Skills', '/skills', true, 3),
  ('achievements', 'Achievements', '/achievements', true, 4),
  ('resume', 'Resume', '/resume', true, 5),
  ('photography', 'Photography', '/photography', true, 6),
  ('contact', 'Contact', '/contact', true, 7);