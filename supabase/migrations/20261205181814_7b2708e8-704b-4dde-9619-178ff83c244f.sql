DROP POLICY "Qualquer pessoa envia foto de feedback" ON storage.objects;
DROP POLICY "Qualquer pessoa envia feedback" ON public.feedbacks;
REVOKE INSERT ON public.feedbacks FROM anon, authenticated;