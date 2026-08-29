-- =============================================================================
-- FASE 3 — RN04 perfil completo + enforcement + estatísticas admin
-- =============================================================================

-- -----------------------------------------------------------------------------
-- perfil_completo — RN04 (mínimo operacional: nome, telefone, endereço)
-- -----------------------------------------------------------------------------

create or replace function public.perfil_completo(p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce((
    select
      nullif(trim(p.nome_completo), '') is not null
      and nullif(trim(p.telefone), '') is not null
      and p.endereco is not null
      and nullif(trim(p.endereco ->> 'logradouro'), '') is not null
      and nullif(trim(p.endereco ->> 'numero'), '') is not null
      and nullif(trim(p.endereco ->> 'bairro'), '') is not null
      and nullif(trim(p.endereco ->> 'cidade'), '') is not null
      and nullif(trim(p.endereco ->> 'estado'), '') is not null
      and length(regexp_replace(coalesce(p.endereco ->> 'cep', ''), '\D', '', 'g')) = 8
    from public.profiles p
    where p.user_id = p_user_id
  ), false);
$$;

comment on function public.perfil_completo(uuid) is
  'RN04 — indica se o perfil tem nome, telefone e endereço completo para entrega.';

revoke all on function public.perfil_completo(uuid) from public;
grant execute on function public.perfil_completo(uuid) to authenticated;


-- -----------------------------------------------------------------------------
-- Trigger — consumidor só cria solicitação com perfil completo
-- -----------------------------------------------------------------------------

create or replace function public.enforce_perfil_completo_solicitacao()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.perfil_completo(NEW.consumidor_id) then
    raise exception 'Complete seu perfil (nome, telefone e endereço) antes de solicitar um livro'
      using errcode = 'P0001';
  end if;
  return NEW;
end;
$$;

drop trigger if exists enforce_rn04_before_insert_solicitacao on public.solicitacoes;

create trigger enforce_rn04_before_insert_solicitacao
  before insert on public.solicitacoes
  for each row
  execute function public.enforce_perfil_completo_solicitacao();


-- -----------------------------------------------------------------------------
-- aceitar_solicitacao — exige perfil completo do doador (RN04)
-- -----------------------------------------------------------------------------

create or replace function public.aceitar_solicitacao(p_solicitacao_id uuid)
returns public.solicitacoes
language plpgsql
security definer
set search_path = public
as $$
declare
  v_ator   uuid := auth.uid();
  v_linha  public.solicitacoes;
  v_atual  public.solicitacoes;
begin
  if v_ator is null then
    raise exception 'É necessário estar autenticado para aceitar uma solicitação'
      using errcode = '42501';
  end if;

  if not (public.is_doador(v_ator) or public.is_admin(v_ator)) then
    raise exception 'Apenas doadores podem aceitar solicitações'
      using errcode = '42501';
  end if;

  if not public.perfil_completo(v_ator) then
    raise exception 'Complete seu perfil (nome, telefone e endereço) antes de aceitar uma doação'
      using errcode = 'P0001';
  end if;

  update public.solicitacoes s
     set doador_id = v_ator,
         status    = 'aceita'
   where s.id            = p_solicitacao_id
     and s.status        = 'pendente'
     and s.doador_id     is null
     and s.consumidor_id <> v_ator
  returning * into v_linha;

  if v_linha.id is not null then
    return v_linha;
  end if;

  select * into v_atual from public.solicitacoes where id = p_solicitacao_id;

  if v_atual.id is null then
    raise exception 'Solicitação não encontrada'
      using errcode = 'P0002';
  elsif v_atual.consumidor_id = v_ator then
    raise exception 'Você não pode aceitar a sua própria solicitação'
      using errcode = 'P0001';
  elsif v_atual.status <> 'pendente' or v_atual.doador_id is not null then
    raise exception 'Esta solicitação já foi aceita por outro doador'
      using errcode = 'P0001';
  else
    raise exception 'Não foi possível aceitar a solicitação'
      using errcode = 'P0001';
  end if;
end;
$$;


-- -----------------------------------------------------------------------------
-- RF10 — estatísticas administrativas
-- -----------------------------------------------------------------------------

create or replace function public.obter_estatisticas_admin()
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_ator uuid := auth.uid();
  v_por_status jsonb;
begin
  if v_ator is null then
    raise exception 'É necessário estar autenticado'
      using errcode = '42501';
  end if;

  if not public.is_admin(v_ator) then
    raise exception 'Apenas administradores podem ver estatísticas globais'
      using errcode = '42501';
  end if;

  select coalesce(jsonb_object_agg(status, cnt), '{}'::jsonb)
    into v_por_status
    from (
      select status, count(*)::int as cnt
      from public.solicitacoes
      group by status
    ) s;

  return jsonb_build_object(
    'solicitacoes_por_status', v_por_status,
    'total_solicitacoes', (select count(*)::int from public.solicitacoes),
    'total_consumidores', (select count(*)::int from public.profiles where tipo_usuario = 'consumidor'),
    'total_doadores', (select count(*)::int from public.profiles where tipo_usuario = 'doador'),
    'entregues_mes', (
      select count(*)::int from public.solicitacoes
      where status = 'entregue'
        and date_trunc('month', data_entrega) = date_trunc('month', now())
    )
  );
end;
$$;

comment on function public.obter_estatisticas_admin() is
  'RF10 — métricas globais para administradores.';

revoke all on function public.obter_estatisticas_admin() from public;
grant execute on function public.obter_estatisticas_admin() to authenticated;
