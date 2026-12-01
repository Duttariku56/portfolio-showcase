-- Portfolio and resume files must be readable by anonymous visitors.
DROP POLICY IF EXISTS "Public read portfolio-images" ON storage.objects;
DROP POLICY IF EXISTS "Public read photos" ON storage.objects;

CREATE POLICY "Public read portfolio-images" ON storage.objects
  FOR SELECT USING (bucket_id = 'portfolio-images');

CREATE POLICY "Public read photos" ON storage.objects
  FOR SELECT USING (bucket_id = 'photos');
