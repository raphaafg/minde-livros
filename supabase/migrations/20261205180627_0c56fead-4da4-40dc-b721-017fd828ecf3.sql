CREATE TABLE public.feedbacks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nome text NOT NULL CHECK (char_length(nome) BETWEEN 2 AND 100),
  email text NOT NULL CHECK (char_length(email) <= 255 AND email ~ '^[^\s@]+@[^\s@]+\.[^\s@]+$'),
  comentario text NOT NULL CHECK (char_length(comentario) BETWEEN 5 AND 2000),
  foto_path text CHECK (foto_path IS NULL OR char_length(foto_path) <= 300),
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT INSERT ON public.feedbacks TO anon, authenticated;
GRANT SELECT ON public.feedbacks TO authenticated;
GRANT ALL ON public.feedbacks TO service_role;
ALTER TABLE public.feedbacks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Qualquer pessoa envia feedback" ON public.feedbacks FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Admins leem feedbacks" ON public.feedbacks FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.is_admin));

CREATE POLICY "Qualquer pessoa envia foto de feedback" ON storage.objects FOR INSERT TO anon, authenticated
  WITH CHECK (bucket_id = 'feedback-fotos');
CREATE POLICY "Admins veem fotos de feedback" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'feedback-fotos' AND EXISTS (SELECT 1 FROM public.profiles p WHERE p.id = auth.uid() AND p.is_admin));