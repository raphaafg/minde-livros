-- Remove the livros table and update solicitacoes to reference Google Books API
DROP TABLE IF EXISTS public.livros;

-- Update solicitacoes table to use Google Books API data
ALTER TABLE public.solicitacoes 
DROP COLUMN IF EXISTS livro_id,
ADD COLUMN google_books_id TEXT NOT NULL,
ADD COLUMN livro_titulo TEXT NOT NULL,
ADD COLUMN livro_autor TEXT,
ADD COLUMN livro_isbn TEXT,
ADD COLUMN livro_capa_url TEXT,
ADD COLUMN livro_editora TEXT,
ADD COLUMN livro_ano_publicacao INTEGER;

-- Update RLS policies to reflect the new structure
DROP POLICY IF EXISTS "Livros são visíveis para todos os usuários autenticados" ON public.livros;
DROP POLICY IF EXISTS "Usuários autenticados podem inserir livros" ON public.livros;