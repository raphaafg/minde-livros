ALTER TABLE public.feedbacks
  ADD COLUMN lido boolean NOT NULL DEFAULT false,
  ADD COLUMN lido_em timestamp with time zone;

GRANT UPDATE (lido, lido_em) ON public.feedbacks TO authenticated;
GRANT DELETE ON public.feedbacks TO authenticated;

CREATE POLICY "Administradores atualizam leitura de feedbacks"
ON public.feedbacks
FOR UPDATE
TO authenticated
USING (public.is_admin(auth.uid()))
WITH CHECK (public.is_admin(auth.uid()));

CREATE POLICY "Administradores excluem feedbacks"
ON public.feedbacks
FOR DELETE
TO authenticated
USING (public.is_admin(auth.uid()));

CREATE POLICY "Administradores excluem fotos de feedbacks"
ON storage.objects
FOR DELETE
TO authenticated
USING (bucket_id = 'feedback-fotos' AND public.is_admin(auth.uid()));