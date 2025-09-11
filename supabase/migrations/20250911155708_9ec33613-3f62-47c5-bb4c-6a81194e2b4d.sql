-- First, remove the foreign key constraint and then the livros table
ALTER TABLE public.solicitacoes DROP CONSTRAINT IF EXISTS solicitacoes_livro_id_fkey;

-- Remove the livros table
DROP TABLE IF EXISTS public.livros;

-- Update solicitacoes table to use Google Books API data
ALTER TABLE public.solicitacoes 
DROP COLUMN IF EXISTS livro_id,
ADD COLUMN google_books_id TEXT NOT NULL DEFAULT '',
ADD COLUMN livro_titulo TEXT NOT NULL DEFAULT '',
ADD COLUMN livro_autor TEXT,
ADD COLUMN livro_isbn TEXT,
ADD COLUMN livro_capa_url TEXT,
ADD COLUMN livro_editora TEXT,
ADD COLUMN livro_ano_publicacao INTEGER;