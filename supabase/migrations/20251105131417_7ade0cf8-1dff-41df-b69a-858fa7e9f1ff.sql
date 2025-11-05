-- Adicionar coluna is_admin na tabela profiles
ALTER TABLE public.profiles 
ADD COLUMN is_admin boolean NOT NULL DEFAULT false;

-- Criar índice para performance em verificações de admin
CREATE INDEX idx_profiles_is_admin ON public.profiles(is_admin) WHERE is_admin = true;