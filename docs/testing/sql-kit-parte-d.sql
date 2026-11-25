-- =============================================================================
-- MINDÊ LIVROS — SQL Kit Parte D (Fase 2)
-- =============================================================================
-- Onde rodar: Supabase Dashboard → SQL Editor → New query
--   https://supabase.com/dashboard/project/idzgjclqlrcascegdxyl/sql/new
--
-- Uso: validação manual/semi-automática quando RN01 bloqueia novo pedido
--      ou quando precisa resetar dados de teste.
--
-- RN01: trigger check_monthly_limit_trigger — conta solicitações do mês
--       com status != 'cancelada'. Entregue/aceita/pendente TODOS contam.
-- =============================================================================


-- ─────────────────────────────────────────────────────────────────────────────
-- 0. DIAGNÓSTICO — por que o limite estourou?
-- ─────────────────────────────────────────────────────────────────────────────

select
  s.id,
  s.status,
  s.livro_titulo,
  s.created_at,
  date_trunc('month', s.created_at) as mes,
  p.email
from public.solicitacoes s
join public.profiles p on p.user_id = s.consumidor_id
where p.email = 'teste.consumidor+minde@gmail.com'
order by s.created_at desc;


-- ─────────────────────────────────────────────────────────────────────────────
-- 1. LIBERAR LIMITE MENSAL (escolha UMA opção)
-- ─────────────────────────────────────────────────────────────────────────────

-- OPÇÃO A — Cancelar pedidos de teste do mês (preserva histórico, libera RN01)
-- Recomendado para continuar testando sem apagar dados.

update public.solicitacoes
   set status = 'cancelada'
 where consumidor_id = (
   select user_id from public.profiles
   where email = 'teste.consumidor+minde@gmail.com'
 )
   and status != 'cancelada'
   and date_trunc('month', created_at) = date_trunc('month', now())
returning id, livro_titulo, status;


-- OPÇÃO B — Apagar só pedidos de teste (mais agressivo)

-- delete from public.solicitacoes
-- where consumidor_id = (
--   select user_id from public.profiles
--   where email = 'teste.consumidor+minde@gmail.com'
-- )
-- returning id, livro_titulo;


-- OPÇÃO C — Bypass temporário do trigger (SQL Editor = postgres)
-- Use só se A/B não bastarem. Sempre reabilite o trigger depois.

-- alter table public.solicitacoes disable trigger check_monthly_limit_trigger;
-- ... rode o INSERT da seção 2 ...
-- alter table public.solicitacoes enable trigger check_monthly_limit_trigger;


-- ─────────────────────────────────────────────────────────────────────────────
-- 2. CRIAR PEDIDO GENÉRICO PENDENTE (após liberar RN01)
-- ─────────────────────────────────────────────────────────────────────────────

insert into public.solicitacoes (
  consumidor_id,
  google_books_id,
  livro_titulo,
  livro_autor,
  livro_isbn,
  livro_editora,
  livro_ano_publicacao,
  justificativa,
  status
) values (
  (select user_id from public.profiles where email = 'teste.consumidor+minde@gmail.com'),
  'teste-parte-d-generico',
  'Livro Genérico — Parte D',
  'Autor Teste',
  '9780000000999',
  'Editora Teste',
  2024,
  'Pedido genérico criado via SQL Kit para validação Fase 2.',
  'pendente'
)
returning id, consumidor_id, status, livro_titulo, created_at;

-- Anote o id retornado → SOLICITACAO_ID nos testes do console


-- ─────────────────────────────────────────────────────────────────────────────
-- 3. PEDIDOS PRONTOS PARA TESTES NEGATIVOS (D7, D11)
-- ─────────────────────────────────────────────────────────────────────────────

-- 3a. Solicitação em COMPRADA (para D11 — consumidor não pode cancelar)
insert into public.solicitacoes (
  consumidor_id, google_books_id, livro_titulo, livro_autor, livro_isbn,
  justificativa, status, doador_id, data_compra
) values (
  (select user_id from public.profiles where email = 'teste.consumidor+minde@gmail.com'),
  'teste-parte-d-d11',
  'Livro D11 — comprada',
  'Autor Teste',
  '9780000000002',
  'Teste RN06 pós-compra.',
  'comprada',
  (select user_id from public.profiles where email = 'teste.doador+minde@gmail.com'),
  now()
)
returning id, status;

-- 3b. Solicitação em ENVIADA (para D7 — doador não confirma recebimento)
insert into public.solicitacoes (
  consumidor_id, google_books_id, livro_titulo, livro_autor, livro_isbn,
  justificativa, status, doador_id, codigo_rastreio, data_compra, data_envio
) values (
  (select user_id from public.profiles where email = 'teste.consumidor+minde@gmail.com'),
  'teste-parte-d-d7',
  'Livro D7 — enviada',
  'Autor Teste',
  '9780000000003',
  'Teste D7 confirmar recebimento.',
  'enviada',
  (select user_id from public.profiles where email = 'teste.doador+minde@gmail.com'),
  'AA123456785BR',
  now(), now()
)
returning id, status;


-- ─────────────────────────────────────────────────────────────────────────────
-- 4. IDs DE REFERÊNCIA
-- ─────────────────────────────────────────────────────────────────────────────

select user_id, email, tipo_usuario
from public.profiles
where email in (
  'teste.consumidor+minde@gmail.com',
  'teste.doador+minde@gmail.com'
);


-- ─────────────────────────────────────────────────────────────────────────────
-- 5. TESTES RPC SEM UI (semi-automático no SQL Editor)
-- ─────────────────────────────────────────────────────────────────────────────
-- Simula auth.uid() do Supabase. Substitua SOLICITACAO_ID e os UUIDs se mudarem.

-- Consumidor de teste (pegue do select acima se necessário):
-- d5472029-... (exemplo — use o valor real do seu banco)

-- D2 registrar_compra — logar como DOADOR
/*
select set_config('request.jwt.claim.sub',
  (select user_id::text from public.profiles where email = 'teste.doador+minde@gmail.com'),
  true);
select set_config('request.jwt.claim.role', 'authenticated', true);
select public.registrar_compra('SOLICITACAO_ID'::uuid);
*/

-- D6 confirmar_recebimento — logar como CONSUMIDOR
/*
select set_config('request.jwt.claim.sub',
  (select user_id::text from public.profiles where email = 'teste.consumidor+minde@gmail.com'),
  true);
select set_config('request.jwt.claim.role', 'authenticated', true);
select public.confirmar_recebimento('SOLICITACAO_ID'::uuid);
*/

-- D11 cancelar em comprada — logar como CONSUMIDOR (deve FALHAR)
/*
select set_config('request.jwt.claim.sub',
  (select user_id::text from public.profiles where email = 'teste.consumidor+minde@gmail.com'),
  true);
select set_config('request.jwt.claim.role', 'authenticated', true);
select public.cancelar_solicitacao('SOLICITACAO_ID_D11'::uuid);
*/

-- D1 CHECK status inválido
/*
update public.solicitacoes
   set status = 'invalido'
 where google_books_id = 'teste-parte-d-d11';
*/


-- ─────────────────────────────────────────────────────────────────────────────
-- 6. B8 — LIMPEZA FINAL
-- ─────────────────────────────────────────────────────────────────────────────

delete from public.solicitacoes
where consumidor_id in (
  select user_id from public.profiles
  where email in (
    'teste.consumidor+minde@gmail.com',
    'teste.doador+minde@gmail.com'
  )
);

select count(*) as restantes
from public.solicitacoes s
join public.profiles p on p.user_id = s.consumidor_id
where p.email like '%teste.%minde@gmail.com';
-- esperado: 0
