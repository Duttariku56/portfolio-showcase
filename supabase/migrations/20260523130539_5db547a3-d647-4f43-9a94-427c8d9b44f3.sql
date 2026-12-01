
DROP POLICY IF EXISTS "Public read portfolio-images" ON storage.objects;
DROP POLICY IF EXISTS "Public read photos" ON storage.objects;

CREATE POLICY "Admin list portfolio-images" ON storage.objects
  FOR SELECT TO authenticated USING (bucket_id = 'portfolio-images' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin list photos" ON storage.objects
  FOR SELECT TO authenticated USING (bucket_id = 'photos' AND public.has_role(auth.uid(), 'admin'));
