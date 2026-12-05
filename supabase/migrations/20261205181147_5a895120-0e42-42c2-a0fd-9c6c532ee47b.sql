DROP POLICY "Qualquer pessoa envia feedback" ON public.feedbacks;
CREATE POLICY "Qualquer pessoa envia feedback" ON public.feedbacks FOR INSERT TO anon, authenticated
  WITH CHECK (
    char_length(trim(nome)) BETWEEN 2 AND 100
    AND char_length(trim(comentario)) BETWEEN 5 AND 2000
    AND (foto_path IS NULL OR foto_path ~ ('^' || id::text || '\.(jpg|png|webp)$'))
  );
DROP POLICY "Admins leem feedbacks" ON public.feedbacks;
CREATE POLICY "Admins leem feedbacks" ON public.feedbacks FOR SELECT TO authenticated USING (public.is_admin(auth.uid()));

DROP POLICY "Qualquer pessoa envia foto de feedback" ON storage.objects;
CREATE POLICY "Qualquer pessoa envia foto de feedback" ON storage.objects FOR INSERT TO anon, authenticated
  WITH CHECK (
    bucket_id = 'feedback-fotos'
    AND name ~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp)$'
    AND (owner_id IS NULL OR owner_id = (select auth.uid()::text))
  );
DROP POLICY "Admins veem fotos de feedback" ON storage.objects;
CREATE POLICY "Admins veem fotos de feedback" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'feedback-fotos' AND public.is_admin(auth.uid()));