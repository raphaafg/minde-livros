-- =============================================================================
-- FASE 4 — Bloco 0A: meio_envio flexível + Bloco 0B: endereço ViaCEP (RN04)
-- =============================================================================

-- -----------------------------------------------------------------------------
-- solicitacoes — meio de envio
-- -----------------------------------------------------------------------------

alter table public.solicitacoes
  add column if not exists meio_envio text,
  add column if not exists observacao_envio text;

update public.solicitacoes
   set meio_envio = 'correios'
 where meio_envio is null
   and codigo_rastreio is not null;

alter table public.solicitacoes
  drop constraint if exists solicitacoes_meio_envio_check;

alter table public.solicitacoes
  add constraint solicitacoes_meio_envio_check
  check (
    meio_envio is null
    or meio_envio in ('correios', 'transportadora', 'entrega_direta')
  );

comment on column public.solicitacoes.meio_envio is
  'Fase 4 — correios | transportadora | entrega_direta (preenchido em registrar_envio).';

comment on column public.solicitacoes.observacao_envio is
  'Fase 4 — obrigatório para entrega_direta; opcional para demais meios.';


-- -----------------------------------------------------------------------------
-- Validação de rastreio por meio_envio
-- -----------------------------------------------------------------------------

create or replace function public.normalizar_codigo_rastreio(p_codigo text)
returns text
language plpgsql
immutable
as $$
declare
  v_limpo text;
begin
  if p_codigo is null or length(trim(p_codigo)) = 0 then
    raise exception 'Informe o código de rastreio'
      using errcode = 'P0001';
  end if;

  v_limpo := upper(regexp_replace(trim(p_codigo), '[\s\-]', '', 'g'));

  if length(v_limpo) > 64 then
    raise exception 'Código de rastreio muito longo (máximo 64 caracteres)'
      using errcode = 'P0001';
  end if;

  return v_limpo;
end;
$$;


create or replace function public.validar_codigo_rastreio(
  p_codigo text,
  p_meio_envio text
)
returns text
language plpgsql
immutable
as $$
declare
  v_meio  text := lower(trim(coalesce(p_meio_envio, '')));
  v_limpo text;
begin
  if v_meio not in ('correios', 'transportadora', 'entrega_direta') then
    raise exception 'Meio de envio inválido'
      using errcode = 'P0001';
  end if;

  if v_meio = 'entrega_direta' then
    return null;
  end if;

  v_limpo := public.normalizar_codigo_rastreio(p_codigo);

  if v_meio = 'correios' then
    if v_limpo !~ '^[A-Z]{2}[0-9]{9}[A-Z]{2}$' then
      raise exception 'Código dos Correios inválido: use o formato AA123456789BR'
        using errcode = 'P0001';
    end if;
    if not public.validar_digito_verificador_s10(v_limpo) then
      raise exception 'Código de rastreio inválido: dígito verificador incorreto'
        using errcode = 'P0001';
    end if;
    return v_limpo;
  end if;

  -- transportadora: flexível, sem armadilha S10
  if length(v_limpo) < 4 then
    raise exception 'Código de rastreio muito curto (mínimo 4 caracteres)'
      using errcode = 'P0001';
  end if;

  if v_limpo !~ '^[A-Z0-9]+$' then
    raise exception 'Código de rastreio contém caracteres inválidos'
      using errcode = 'P0001';
  end if;

  if v_limpo !~ '[0-9]' then
    raise exception 'Código de rastreio deve conter ao menos um número'
      using errcode = 'P0001';
  end if;

  return v_limpo;
end;
$$;

comment on function public.validar_codigo_rastreio(text, text) is
  'Valida rastreio conforme meio_envio: correios (S10), transportadora (4–64 alfanum.), entrega_direta (null).';


-- -----------------------------------------------------------------------------
-- registrar_envio — assinatura Fase 4
-- -----------------------------------------------------------------------------

drop function if exists public.registrar_envio(uuid, text);

create or replace function public.registrar_envio(
  p_solicitacao_id uuid,
  p_meio_envio text,
  p_codigo_rastreio text default null,
  p_observacao_envio text default null
)
returns public.solicitacoes
language plpgsql
security definer
set search_path = public
as $$
declare
  v_ator       uuid := auth.uid();
  v_meio       text := lower(trim(coalesce(p_meio_envio, '')));
  v_codigo     text;
  v_observacao text := nullif(trim(coalesce(p_observacao_envio, '')), '');
  v_linha      public.solicitacoes;
begin
  if v_ator is null then
    raise exception 'É necessário estar autenticado'
      using errcode = '42501';
  end if;

  if v_meio not in ('correios', 'transportadora', 'entrega_direta') then
    raise exception 'Selecione um meio de envio válido'
      using errcode = 'P0001';
  end if;

  perform public.pode_gerenciar_doacao(p_solicitacao_id, v_ator);

  if v_meio = 'entrega_direta' then
    if v_observacao is null or length(v_observacao) < 10 then
      raise exception 'Descreva como a entrega será feita (mínimo 10 caracteres)'
        using errcode = 'P0001';
    end if;
    v_codigo := null;
  else
    v_codigo := public.validar_codigo_rastreio(p_codigo_rastreio, v_meio);
  end if;

  update public.solicitacoes
     set status           = 'enviada',
         meio_envio       = v_meio,
         codigo_rastreio  = v_codigo,
         observacao_envio = v_observacao,
         data_envio       = now()
   where id     = p_solicitacao_id
     and status = 'comprada'
  returning * into v_linha;

  if v_linha.id is null then
    raise exception 'Só é possível registrar envio de solicitações com status comprada'
      using errcode = 'P0001';
  end if;

  return v_linha;
end;
$$;

comment on function public.registrar_envio(uuid, text, text, text) is
  'Transição comprada -> enviada. Meio flexível: correios, transportadora ou entrega_direta (Fase 4).';

revoke all on function public.registrar_envio(uuid, text, text, text) from public;
grant execute on function public.registrar_envio(uuid, text, text, text) to authenticated;


-- -----------------------------------------------------------------------------
-- perfil_completo — exige endereço validado via ViaCEP (Fase 4 / RN04)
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
      and (p.endereco ->> 'fonte') = 'viacep'
      and nullif(trim(p.endereco ->> 'validado_em'), '') is not null
    from public.profiles p
    where p.user_id = p_user_id
  ), false);
$$;

comment on function public.perfil_completo(uuid) is
  'RN04 — perfil completo com endereço validado via ViaCEP (Fase 4).';
