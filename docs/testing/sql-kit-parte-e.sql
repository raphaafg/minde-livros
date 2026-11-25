-- Parte E — SQL Kit Fase 3 (RN04 + RF10)
-- Executar no Supabase SQL Editor (projeto idzgjclqlrcascegdxyl)
--
-- ORDEM:
--   0) Aplicar migration Fase 3 (obrigatorio antes dos testes RN04/RF10)
--      Arquivo: supabase/migrations/20260829163000_fase3_perfil_completo_rn04.sql
--   1) Criar admin de teste (bloco abaixo)
--   2) Conferir com SELECT no final

-- ---------------------------------------------------------------------------
-- 0) Migration Fase 3 aplicada?
-- ---------------------------------------------------------------------------
select exists (
  select 1
  from pg_proc p
  join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public'
    and p.proname = 'perfil_completo'
) as migration_fase3_aplicada;
-- Esperado: true. Se false, cole e execute 20260829163000_fase3_perfil_completo_rn04.sql

-- ---------------------------------------------------------------------------
-- 1) Criar conta ADMIN de teste
-- Email: teste.admin+minde@gmail.com | Senha: Adm!n1 | Nome: Admin
--
-- Se falhou antes: rode o diagnostico (1a), depois o bloco 1b.
-- ---------------------------------------------------------------------------

-- 1a) Diagnostico
select 'auth.users' as origem, id::text as id, email
from auth.users
where email = 'teste.admin+minde@gmail.com'
union all
select 'profiles' as origem, user_id::text, email
from public.profiles
where email = 'teste.admin+minde@gmail.com';

-- 1b) Criacao completa (idempotente; cria perfil manualmente se preciso)
do $$
declare
  v_email constant text := 'teste.admin+minde@gmail.com';
  v_password constant text := 'Adm!n1';
  v_user_id uuid;
begin
  select id into v_user_id from auth.users where email = v_email;

  if v_user_id is null then
    v_user_id := gen_random_uuid();

    insert into auth.users (
      id,
      instance_id,
      aud,
      role,
      email,
      encrypted_password,
      email_confirmed_at,
      raw_app_meta_data,
      raw_user_meta_data,
      is_super_admin,
      is_sso_user,
      created_at,
      updated_at,
      confirmation_token,
      email_change,
      email_change_token_new,
      recovery_token
    ) values (
      v_user_id,
      '00000000-0000-0000-0000-000000000000',
      'authenticated',
      'authenticated',
      v_email,
      extensions.crypt(v_password, extensions.gen_salt('bf')),
      now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      '{"nome_completo":"Admin","tipo_usuario":"doador"}'::jsonb,
      false,
      false,
      now(),
      now(),
      '',
      '',
      '',
      ''
    );

    insert into auth.identities (
      id,
      user_id,
      provider_id,
      identity_data,
      provider,
      last_sign_in_at,
      created_at,
      updated_at
    ) values (
      gen_random_uuid(),
      v_user_id,
      v_user_id::text,
      jsonb_build_object('sub', v_user_id::text, 'email', v_email),
      'email',
      now(),
      now(),
      now()
    );
  end if;

  -- Perfil manual (trigger pode nao rodar em insert SQL direto)
  insert into public.profiles (
    user_id,
    email,
    nome_completo,
    tipo_usuario,
    is_admin,
    telefone,
    endereco
  ) values (
    v_user_id,
    v_email,
    'Admin',
    'doador',
    true,
    '(11) 99999-0003',
    jsonb_build_object(
      'logradouro', 'Rua Admin',
      'numero', '1',
      'bairro', 'Centro',
      'cidade', 'Sao Paulo',
      'estado', 'SP',
      'cep', '01310100'
    )
  )
  on conflict (user_id) do update set
    email = excluded.email,
    nome_completo = excluded.nome_completo,
    tipo_usuario = excluded.tipo_usuario,
    is_admin = true,
    telefone = excluded.telefone,
    endereco = excluded.endereco;
end $$;

-- Se 1b falhar com "duplicate key" em auth.users mas sem perfil, rode so isto:
-- insert into public.profiles (user_id, email, nome_completo, tipo_usuario, is_admin, telefone, endereco)
-- select id, email, 'Admin', 'doador', true, '(11) 99999-0003',
--   '{"logradouro":"Rua Admin","numero":"1","bairro":"Centro","cidade":"Sao Paulo","estado":"SP","cep":"01310100"}'::jsonb
-- from auth.users where email = 'teste.admin+minde@gmail.com'
-- on conflict (user_id) do update set is_admin = true, nome_completo = 'Admin', tipo_usuario = 'doador';

-- Se precisar recomecar do zero (CUIDADO: apaga a conta admin):
-- delete from public.profiles where email = 'teste.admin+minde@gmail.com';
-- delete from auth.identities where user_id in (select id from auth.users where email = 'teste.admin+minde@gmail.com');
-- delete from auth.users where email = 'teste.admin+minde@gmail.com';

-- ---------------------------------------------------------------------------
-- 2) Conferir admin criado (funciona com ou sem migration Fase 3)
-- ---------------------------------------------------------------------------
select
  user_id,
  email,
  nome_completo,
  tipo_usuario,
  is_admin,
  telefone is not null
    and endereco is not null
    and nullif(trim(nome_completo), '') is not null as perfil_preenchido
from public.profiles
where email = 'teste.admin+minde@gmail.com';

-- Se migration Fase 3 ja aplicada, pode usar tambem:
-- select email, public.perfil_completo(user_id) as perfil_ok
-- from public.profiles where email = 'teste.admin+minde@gmail.com';

-- ---------------------------------------------------------------------------
-- IDs de teste
-- ---------------------------------------------------------------------------
select user_id, email, tipo_usuario, nome_completo, telefone, endereco, is_admin
from public.profiles
where email in (
  'teste.consumidor+minde@gmail.com',
  'teste.doador+minde@gmail.com',
  'teste.admin+minde@gmail.com'
)
order by email;

-- ---------------------------------------------------------------------------
-- E1 — perfil_completo (consumidor)
-- ---------------------------------------------------------------------------
select
  email,
  public.perfil_completo(user_id) as perfil_ok
from public.profiles
where email = 'teste.consumidor+minde@gmail.com';

-- ---------------------------------------------------------------------------
-- E1 — simular INSERT sem perfil (limpar endereco temporariamente)
-- ATENCAO: reverta apos o teste!
-- ---------------------------------------------------------------------------
-- update public.profiles
-- set endereco = null
-- where email = 'teste.consumidor+minde@gmail.com';
--
-- Tentar INSERT via app ou:
-- insert into public.solicitacoes (consumidor_id, google_books_id, livro_titulo, justificativa, status)
-- values ('CONSUMIDOR_UID', 'test', 'Livro Teste', 'Justificativa teste', 'pendente');
-- Esperado: erro "Complete seu perfil..."

-- ---------------------------------------------------------------------------
-- E2 — perfil_completo (doador)
-- ---------------------------------------------------------------------------
select
  email,
  public.perfil_completo(user_id) as perfil_ok
from public.profiles
where email = 'teste.doador+minde@gmail.com';

-- ---------------------------------------------------------------------------
-- E6 — estatisticas admin (requer sessao admin autenticada via RPC no app)
-- Via SQL direto (service role / postgres):
-- select public.obter_estatisticas_admin();
-- Nota: a funcao exige auth.uid() admin — validar pelo app em /admin

-- ---------------------------------------------------------------------------
-- Contagens RF10 (referencia manual)
-- ---------------------------------------------------------------------------
select status, count(*)::int as cnt
from public.solicitacoes
group by status
order by status;

select count(*)::int as total_consumidores
from public.profiles where tipo_usuario = 'consumidor';

select count(*)::int as total_doadores
from public.profiles where tipo_usuario = 'doador';

select count(*)::int as entregues_mes
from public.solicitacoes
where status = 'entregue'
  and date_trunc('month', data_entrega) = date_trunc('month', now());

-- ---------------------------------------------------------------------------
-- Restaurar perfil consumidor (se limpou para E1)
-- ---------------------------------------------------------------------------
-- update public.profiles
-- set
--   telefone = '(11) 99999-0001',
--   endereco = '{"logradouro":"Rua Teste","numero":"100","bairro":"Centro","cidade":"Sao Paulo","estado":"SP","cep":"01310100"}'::jsonb
-- where email = 'teste.consumidor+minde@gmail.com';
