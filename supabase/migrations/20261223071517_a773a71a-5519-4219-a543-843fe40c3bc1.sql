DROP POLICY IF EXISTS "Anyone can track visits" ON public.page_visits;
CREATE POLICY "Anyone can track visits"
ON public.page_visits
FOR INSERT
TO public
WITH CHECK (
  char_length(btrim(visitor_id)) BETWEEN 1 AND 128
  AND page_path LIKE '/%'
  AND char_length(page_path) BETWEEN 1 AND 2048
  AND (user_agent IS NULL OR char_length(user_agent) <= 4096)
  AND (referrer IS NULL OR char_length(referrer) <= 4096)
);

DROP POLICY IF EXISTS "Anyone can submit contact form" ON public.contact_messages;
CREATE POLICY "Anyone can submit contact form"
ON public.contact_messages
FOR INSERT
TO anon, authenticated
WITH CHECK (
  char_length(btrim(name)) BETWEEN 1 AND 200
  AND char_length(btrim(email)) BETWEEN 3 AND 255
  AND email ~* '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$'
  AND char_length(btrim(message)) BETWEEN 1 AND 5000
  AND (mobile_number IS NULL OR char_length(btrim(mobile_number)) <= 20)
);

DROP POLICY IF EXISTS "Authenticated users can view chat media" ON storage.objects;
CREATE POLICY "Users can view own chat media and admins can view all"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'chat-media'
  AND (
    (storage.foldername(name))[1] = auth.uid()::text
    OR public.has_role(auth.uid(), 'admin'::app_role)
  )
);

DROP POLICY IF EXISTS "Certificate images are publicly accessible" ON storage.objects;
DROP POLICY IF EXISTS "Anyone can view project images" ON storage.objects;