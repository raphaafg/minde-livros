-- =============================================================================
-- FASE 2 — Máquina de estados, rastreio, recebimento, avaliações e entrega
-- SEC-03, RF04–RF09, RN02, RN03, RN06 (esclarecimento pós-compra)
-- =============================================================================
--
-- Transições de domínio (todas via RPC SECURITY DEFINER):
--   aceita    -> comprada   registrar_compra
--   comprada  -> enviada    registrar_envio (+ codigo_rastreio obrigatório, RN03)
--   enviada   -> entregue   confirmar_recebimento (consumidor, RN02)
--   entregue  -> (avaliação) registrar_avaliacao (RF09)
--
-- Rastreabilidade: docs/audit/FASE-2-CORRECOES.md
-- =============================================================================


-- -----------------------------------------------------------------------------
-- SEC-03 — vocabulário fechado de status
-- -----------------------------------------------------------------------------

alter table public.solicitacoes
  drop constraint if exists solicitacoes_status_check;

alter table public.solicitacoes
  add constraint solicitacoes_status_check
  check (status in (
    'pendente', 'aceita', 'comprada', 'enviada', 'entregue', 'cancelada'
  ));


-- -----------------------------------------------------------------------------
-- Validação de código de rastreio
-- -----------------------------------------------------------------------------
-- Padrão primário: UPU S10 (Correios) — 2 letras + 9 dígitos + 2 letras, com
-- dígito verificador (RN03 / RF08).
-- Fallback: transportadoras alternativas — 8–32 caracteres alfanuméricos,
-- ao menos 1 dígito, sem caracteres especiais após normalização.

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

  if length(v_limpo) > 32 then
    raise exception 'Código de rastreio muito longo (máximo 32 caracteres)'
      using errcode = 'P0001';
  end if;

  return v_limpo;
end;
$$;


create or replace function public.validar_digito_verificador_s10(p_codigo text)
returns boolean
language plpgsql
immutable
as $$
declare
  v_serial text;
  v_claimed int;
  v_sum    int := 0;
  v_weights int[] := array[8, 6, 4, 2, 3, 5, 9, 7];
  v_r      int;
  v_expected int;
  i        int;
begin
  v_serial := substring(p_codigo from 3 for 8);
  v_claimed := substring(p_codigo from 11 for 1)::int;

  for i in 1..8 loop
    v_sum := v_sum + (substring(v_serial from i for 1)::int * v_weights[i]);
  end loop;

  v_r := v_sum % 11;
  v_expected := case
    when v_r = 1 then 0
    when v_r = 0 then 5
    else 11 - v_r
  end;

  return v_expected = v_claimed;
end;
$$;


create or replace function public.validar_codigo_rastreio(p_codigo text)
returns text
language plpgsql
immutable
as $$
declare
  v_limpo text;
begin
  v_limpo := public.normalizar_codigo_rastreio(p_codigo);

  -- Formato UPU S10 (Correios e padrão internacional)
  if v_limpo ~ '^[A-Z]{2}[0-9]{9}[A-Z]{2}$' then
    if not public.validar_digito_verificador_s10(v_limpo) then
      raise exception 'Código de rastreio inválido: dígito verificador incorreto'
        using errcode = 'P0001';
    end if;
    return v_limpo;
  end if;

  -- Fallback para outras transportadoras (Loggi, Jadlog, etc.)
  if length(v_limpo) < 8 then
    raise exception 'Código de rastreio muito curto (mínimo 8 caracteres)'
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

comment on function public.validar_codigo_rastreio(text) is
  'Normaliza e valida código de rastreio. Aceita UPU S10 (Correios) com dígito verificador ou formato genérico 8–32 alfanumérico.';


-- -----------------------------------------------------------------------------
-- Helper interno: doador designado ou administrador
-- -----------------------------------------------------------------------------

create or replace function public.pode_gerenciar_doacao(p_solicitacao_id uuid, p_ator uuid)
returns public.solicitacoes
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_linha public.solicitacoes;
begin
  select * into v_linha from public.solicitacoes where id = p_solicitacao_id;

  if v_linha.id is null then
    raise exception 'Solicitação não encontrada'
      using errcode = 'P0002';
  end if;

  if public.is_admin(p_ator) then
    return v_linha;
  end if;

  if v_linha.doador_id is distinct from p_ator then
    raise exception 'Você não tem permissão para gerenciar esta doação'
      using errcode = '42501';
  end if;

  return v_linha;
end;
$$;


-- -----------------------------------------------------------------------------
-- RF07 — registrar compra (aceita -> comprada)
-- -----------------------------------------------------------------------------

create or replace function public.registrar_compra(p_solicitacao_id uuid)
returns public.solicitacoes
language plpgsql
security definer
set search_path = public
as $$
declare
  v_ator  uuid := auth.uid();
  v_atual public.solicitacoes;
  v_linha public.solicitacoes;
begin
  if v_ator is null then
    raise exception 'É necessário estar autenticado'
      using errcode = '42501';
  end if;

  v_atual := public.pode_gerenciar_doacao(p_solicitacao_id, v_ator);

  update public.solicitacoes
     set status      = 'comprada',
         data_compra = now()
   where id     = p_solicitacao_id
     and status = 'aceita'
  returning * into v_linha;

  if v_linha.id is null then
    raise exception 'Só é possível registrar compra de solicitações com status aceita'
      using errcode = 'P0001';
  end if;

  return v_linha;
end;
$$;

comment on function public.registrar_compra(uuid) is
  'Transição aceita -> comprada. Ator: doador designado ou administrador (RF07).';

revoke all on function public.registrar_compra(uuid) from public;
grant execute on function public.registrar_compra(uuid) to authenticated;


-- -----------------------------------------------------------------------------
-- RF08 + RN03 — registrar envio (comprada -> enviada, rastreio obrigatório)
-- -----------------------------------------------------------------------------

create or replace function public.registrar_envio(
  p_solicitacao_id uuid,
  p_codigo_rastreio text
)
returns public.solicitacoes
language plpgsql
security definer
set search_path = public
as $$
declare
  v_ator    uuid := auth.uid();
  v_codigo  text;
  v_linha   public.solicitacoes;
begin
  if v_ator is null then
    raise exception 'É necessário estar autenticado'
      using errcode = '42501';
  end if;

  perform public.pode_gerenciar_doacao(p_solicitacao_id, v_ator);
  v_codigo := public.validar_codigo_rastreio(p_codigo_rastreio);

  update public.solicitacoes
     set status          = 'enviada',
         codigo_rastreio = v_codigo,
         data_envio      = now()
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

comment on function public.registrar_envio(uuid, text) is
  'Transição comprada -> enviada. Exige codigo_rastreio validado (RF08, RN03).';

revoke all on function public.registrar_envio(uuid, text) from public;
grant execute on function public.registrar_envio(uuid, text) to authenticated;


-- -----------------------------------------------------------------------------
-- RF05 + RN02 — confirmar recebimento (enviada -> entregue)
-- -----------------------------------------------------------------------------

create or replace function public.confirmar_recebimento(p_solicitacao_id uuid)
returns public.solicitacoes
language plpgsql
security definer
set search_path = public
as $$
declare
  v_ator  uuid := auth.uid();
  v_atual public.solicitacoes;
  v_linha public.solicitacoes;
begin
  if v_ator is null then
    raise exception 'É necessário estar autenticado'
      using errcode = '42501';
  end if;

  select * into v_atual from public.solicitacoes where id = p_solicitacao_id;

  if v_atual.id is null then
    raise exception 'Solicitação não encontrada'
      using errcode = 'P0002';
  end if;

  if not (v_atual.consumidor_id = v_ator or public.is_admin(v_ator)) then
    raise exception 'Apenas o consumidor pode confirmar o recebimento'
      using errcode = '42501';
  end if;

  update public.solicitacoes
     set status        = 'entregue',
         data_entrega  = now()
   where id     = p_solicitacao_id
     and status = 'enviada'
  returning * into v_linha;

  if v_linha.id is null then
    raise exception 'Só é possível confirmar recebimento de solicitações com status enviada'
      using errcode = 'P0001';
  end if;

  return v_linha;
end;
$$;

comment on function public.confirmar_recebimento(uuid) is
  'Transição enviada -> entregue. Ator: consumidor da solicitação ou administrador (RF05, RN02).';

revoke all on function public.confirmar_recebimento(uuid) from public;
grant execute on function public.confirmar_recebimento(uuid) to authenticated;


-- -----------------------------------------------------------------------------
-- RF09 — avaliação mútua (somente após entregue)
-- Comentário opcional nos primeiros 30 dias; obrigatório depois.
-- -----------------------------------------------------------------------------

create or replace function public.registrar_avaliacao(
  p_solicitacao_id uuid,
  p_nota integer,
  p_comentario text default null
)
returns public.solicitacoes
language plpgsql
security definer
set search_path = public
as $$
declare
  v_ator       uuid := auth.uid();
  v_atual      public.solicitacoes;
  v_linha      public.solicitacoes;
  v_comentario text;
  v_prazo      constant interval := interval '30 days';
begin
  if v_ator is null then
    raise exception 'É necessário estar autenticado'
      using errcode = '42501';
  end if;

  if p_nota is null or p_nota < 1 or p_nota > 5 then
    raise exception 'A avaliação deve ser um número entre 1 e 5'
      using errcode = 'P0001';
  end if;

  select * into v_atual from public.solicitacoes where id = p_solicitacao_id;

  if v_atual.id is null then
    raise exception 'Solicitação não encontrada'
      using errcode = 'P0002';
  end if;

  if v_atual.status <> 'entregue' then
    raise exception 'Avaliações só podem ser registradas após a entrega'
      using errcode = 'P0001';
  end if;

  v_comentario := nullif(trim(coalesce(p_comentario, '')), '');

  if v_atual.data_entrega is not null
     and v_atual.data_entrega < now() - v_prazo
     and v_comentario is null then
    raise exception 'Após 30 dias da entrega, o comentário da avaliação é obrigatório'
      using errcode = 'P0001';
  end if;

  if v_atual.consumidor_id = v_ator then
    if v_atual.avaliacao_consumidor is not null then
      raise exception 'Você já avaliou esta doação'
        using errcode = 'P0001';
    end if;

    update public.solicitacoes
       set avaliacao_consumidor  = p_nota,
           comentario_consumidor = v_comentario
     where id = p_solicitacao_id
    returning * into v_linha;

  elsif v_atual.doador_id = v_ator then
    if v_atual.avaliacao_doador is not null then
      raise exception 'Você já avaliou esta doação'
        using errcode = 'P0001';
    end if;

    update public.solicitacoes
       set avaliacao_doador  = p_nota,
           comentario_doador = v_comentario
     where id = p_solicitacao_id
    returning * into v_linha;

  else
    raise exception 'Você não tem permissão para avaliar esta solicitação'
      using errcode = '42501';
  end if;

  return v_linha;
end;
$$;

comment on function public.registrar_avaliacao(uuid, integer, text) is
  'RF09 — avaliação mútua após entregue. Comentário opcional até 30 dias após data_entrega; obrigatório depois.';

revoke all on function public.registrar_avaliacao(uuid, integer, text) from public;
grant execute on function public.registrar_avaliacao(uuid, integer, text) to authenticated;


-- -----------------------------------------------------------------------------
-- Dados de entrega — expor endereço do consumidor ao doador após aceite
-- -----------------------------------------------------------------------------

create or replace function public.obter_dados_entrega(p_solicitacao_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_ator     uuid := auth.uid();
  v_sol      public.solicitacoes;
  v_profile  public.profiles;
begin
  if v_ator is null then
    raise exception 'É necessário estar autenticado'
      using errcode = '42501';
  end if;

  select * into v_sol from public.solicitacoes where id = p_solicitacao_id;

  if v_sol.id is null then
    raise exception 'Solicitação não encontrada'
      using errcode = 'P0002';
  end if;

  if v_sol.status not in ('aceita', 'comprada', 'enviada', 'entregue') then
    raise exception 'Dados de entrega disponíveis apenas após o aceite'
      using errcode = 'P0001';
  end if;

  if not (v_sol.doador_id = v_ator or public.is_admin(v_ator)) then
    raise exception 'Você não tem permissão para ver os dados de entrega'
      using errcode = '42501';
  end if;

  select * into v_profile from public.profiles where user_id = v_sol.consumidor_id;

  if v_profile.user_id is null then
    raise exception 'Perfil do consumidor não encontrado'
      using errcode = 'P0002';
  end if;

  return jsonb_build_object(
    'nome_completo', v_profile.nome_completo,
    'telefone',      v_profile.telefone,
    'endereco',      v_profile.endereco
  );
end;
$$;

comment on function public.obter_dados_entrega(uuid) is
  'Retorna nome, telefone e endereço do consumidor ao doador designado (ou admin) após aceite.';

revoke all on function public.obter_dados_entrega(uuid) from public;
grant execute on function public.obter_dados_entrega(uuid) to authenticated;


-- -----------------------------------------------------------------------------
-- RN06 — esclarecer: cancelamento do consumidor só em pendente ou aceita (15d)
-- -----------------------------------------------------------------------------

comment on function public.cancelar_solicitacao(uuid) is
  'Cancela uma solicitação. Consumidor: pendente, ou aceita após 15 dias sem movimentação (RN06). Após comprada/enviada o consumidor não cancela. Admin: qualquer não finalizada.';
