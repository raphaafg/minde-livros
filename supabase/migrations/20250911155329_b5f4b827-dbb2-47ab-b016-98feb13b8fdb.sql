-- Criar tabela para livros encontrados nas APIs
CREATE TABLE public.livros (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  isbn TEXT,
  titulo TEXT NOT NULL,
  autor TEXT,
  editora TEXT,
  ano_publicacao INTEGER,
  descricao TEXT,
  capa_url TEXT,
  google_books_id TEXT,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Criar tabela para solicitações de livros
CREATE TABLE public.solicitacoes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  consumidor_id UUID NOT NULL,
  livro_id UUID NOT NULL REFERENCES public.livros(id),
  justificativa TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pendente', -- pendente, atendida, enviada, entregue, cancelada
  doador_id UUID NULL,
  codigo_rastreio TEXT NULL,
  data_compra TIMESTAMP WITH TIME ZONE NULL,
  data_envio TIMESTAMP WITH TIME ZONE NULL,
  data_entrega TIMESTAMP WITH TIME ZONE NULL,
  avaliacao_consumidor INTEGER NULL CHECK (avaliacao_consumidor >= 1 AND avaliacao_consumidor <= 5),
  comentario_consumidor TEXT NULL,
  avaliacao_doador INTEGER NULL CHECK (avaliacao_doador >= 1 AND avaliacao_doador <= 5),
  comentario_doador TEXT NULL,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Índices para performance
CREATE INDEX idx_solicitacoes_consumidor ON public.solicitacoes(consumidor_id);
CREATE INDEX idx_solicitacoes_doador ON public.solicitacoes(doador_id);
CREATE INDEX idx_solicitacoes_status ON public.solicitacoes(status);
CREATE INDEX idx_livros_isbn ON public.livros(isbn);
CREATE INDEX idx_livros_google_id ON public.livros(google_books_id);

-- Habilitar RLS
ALTER TABLE public.livros ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.solicitacoes ENABLE ROW LEVEL SECURITY;

-- Políticas RLS para livros (todos podem visualizar)
CREATE POLICY "Livros são visíveis para todos os usuários autenticados" 
ON public.livros 
FOR SELECT 
TO authenticated
USING (true);

CREATE POLICY "Usuários autenticados podem inserir livros" 
ON public.livros 
FOR INSERT 
TO authenticated
WITH CHECK (true);

-- Políticas RLS para solicitações
CREATE POLICY "Consumidores podem visualizar suas próprias solicitações" 
ON public.solicitacoes 
FOR SELECT 
TO authenticated
USING (auth.uid() = consumidor_id);

CREATE POLICY "Doadores podem visualizar solicitações pendentes" 
ON public.solicitacoes 
FOR SELECT 
TO authenticated
USING (status = 'pendente' OR auth.uid() = doador_id);

CREATE POLICY "Consumidores podem criar suas próprias solicitações" 
ON public.solicitacoes 
FOR INSERT 
TO authenticated
WITH CHECK (auth.uid() = consumidor_id);

CREATE POLICY "Consumidores podem atualizar suas próprias solicitações" 
ON public.solicitacoes 
FOR UPDATE 
TO authenticated
USING (auth.uid() = consumidor_id);

CREATE POLICY "Doadores podem atualizar solicitações que aceitaram" 
ON public.solicitacoes 
FOR UPDATE 
TO authenticated
USING (auth.uid() = doador_id);

-- Triggers para updated_at
CREATE TRIGGER update_livros_updated_at
BEFORE UPDATE ON public.livros
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_solicitacoes_updated_at
BEFORE UPDATE ON public.solicitacoes
FOR EACH ROW
EXECUTE FUNCTION public.update_updated_at_column();

-- Função para verificar limite mensal de solicitações
CREATE OR REPLACE FUNCTION public.check_monthly_request_limit()
RETURNS TRIGGER AS $$
BEGIN
  -- Verificar se o usuário já fez uma solicitação este mês
  IF EXISTS (
    SELECT 1 FROM public.solicitacoes 
    WHERE consumidor_id = NEW.consumidor_id 
    AND DATE_TRUNC('month', created_at) = DATE_TRUNC('month', NOW())
    AND status != 'cancelada'
  ) THEN
    RAISE EXCEPTION 'Você só pode solicitar um livro por mês';
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger para aplicar limite mensal
CREATE TRIGGER check_monthly_limit_trigger
BEFORE INSERT ON public.solicitacoes
FOR EACH ROW
EXECUTE FUNCTION public.check_monthly_request_limit();