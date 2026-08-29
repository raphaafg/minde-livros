-- =============================================================================
-- FASE 4 — Blocos 1–3: admin enriquecido, audit_log, bloqueio de contas (RN05)
-- =============================================================================

-- -----------------------------------------------------------------------------
-- Schema — colunas auxiliares
-- -----------------------------------------------------------------------------

alter table public.solicitacoes
  add column if not exists data_aceite timestamptz,
  add column if not exists cancelamento_motivo text;

comment on column public.solicitacoes.data_aceite is
  'Momento em que a solicitação foi aceita por um doador (Fase 4).';

comment on column public.solicitacoes.cancelamento_motivo is
  'Motivo registrado quando admin cancela a solicitação (Fase 4).';

-- Backfill: solicitações já aceitas ou além
update public.solicitacoes
   set data_aceite = coalesce(data_aceite, updated_at)
 where doador_id is not null
   and status not in ('pendente', 'cancelada')
   and data_aceite is null;

alter table public.profiles
  add column if not exists bloqueado_em timestamptz,
  add column if not exists bloqueio_motivo text;

comment on column public.profiles.bloqueado_em is
  'Conta bloqueada manualmente por administrador (RN05 parcial, Fase 4).';

comment on column public.profiles.bloqueio_motivo is
  'Motivo do bloqueio administrativo (RN05 parcial, Fase 4).';


-- -----------------------------------------------------------------------------
-- audit_log
-- -----------------------------------------------------------------------------

create table if not exists public.audit_log (
  id         uuid primary key default gen_random_uuid(),
  evento     text not null,
  ator_id    uuid references auth.users(id) on delete set null,
  alvo_tipo  text not null,
  alvo_id    uuid not null,
  payload    jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_audit_log_created_at on public.audit_log (created_at desc);
create index if not exists idx_audit_log_evento on public.audit_log (evento);
create index if not exists idx_audit_log_alvo on public.audit_log (alvo_tipo, alvo_id);

comment on table public.audit_log is
  'Trilha de auditoria de eventos de domínio e ações administrativas (Fase 4 / RF10-C).';

alter table public.audit_log enable row level security;

drop policy if exists "Administradores podem visualizar audit_log" on public.audit_log;

create policy "Administradores podem visualizar audit_log"
on public.audit_log
for select
to authenticated
using (public.is_admin(auth.uid()));


-- -----------------------------------------------------------------------------
-- Helpers internos
-- -----------------------------------------------------------------------------

create or replace function public.conta_bloqueada(p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select p.bloqueado_em is not null from public.profiles p where p.user_id = p_user_id),
    false
  );
$$;

comment on function public.conta_bloqueada(uuid) is
  'Indica se a conta foi bloqueada por administrador (RN05 parcial).';

revoke all on function public.conta_bloqueada(uuid) from public;
grant execute on function public.conta_bloqueada(uuid) to authenticated;


create or replace function public.registrar_audit_log(
  p_evento    text,
  p_ator_id   uuid,
  p_alvo_tipo text,
  p_alvo_id   uuid,
  p_payload   jsonb default null
)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.audit_log (evento, ator_id, alvo_tipo, alvo_id, payload)
  values (p_evento, p_ator_id, p_alvo_tipo, p_alvo_id, p_payload);
end;
$$;

comment on function public.registrar_audit_log(text, uuid, text, uuid, jsonb) is
  'Registro interno de eventos — chamado por RPCs/triggers SECURITY DEFINER.';

revoke all on function public.registrar_audit_log(text, uuid, text, uuid, jsonb) from public;


-- -----------------------------------------------------------------------------
-- RLS — admin pode ver perfis (nome/email em painel admin)
-- -----------------------------------------------------------------------------

drop policy if exists "Administradores podem visualizar todos os perfis" on public.profiles;

create policy "Administradores podem visualizar todos os perfis"
on public.profiles
for select
to authenticated
using (public.is_admin(auth.uid()));


-- -----------------------------------------------------------------------------
-- Trigger — bloqueio de conta impede novas solicitações (RN05 parcial)
-- -----------------------------------------------------------------------------

create or replace function public.enforce_perfil_completo_solicitacao()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if public.conta_bloqueada(NEW.consumidor_id) then
    raise exception 'Sua conta está bloqueada. Entre em contato com a administração.'
      using errcode = '42501';
  end if;

  if not public.perfil_completo(NEW.consumidor_id) then
    raise exception 'Complete seu perfil (nome, telefone e endereço) antes de solicitar um livro'
      using errcode = 'P0001';
  end if;

  return NEW;
end;
$$;


-- -----------------------------------------------------------------------------
-- Trigger — auditoria na criação de solicitação
-- -----------------------------------------------------------------------------

create or replace function public.audit_solicitacao_criada()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform public.registrar_audit_log(
    'solicitacao_criada',
    NEW.consumidor_id,
    'solicitacao',
    NEW.id,
    jsonb_build_object(
      'livro_titulo', NEW.livro_titulo,
      'status', NEW.status
    )
  );
  return NEW;
end;
$$;

drop trigger if exists audit_solicitacao_criada_trigger on public.solicitacoes;

create trigger audit_solicitacao_criada_trigger
  after insert on public.solicitacoes
  for each row
  execute function public.audit_solicitacao_criada();


-- -----------------------------------------------------------------------------
-- Trigger — impedir auto-alteração de bloqueio / promoção admin
-- -----------------------------------------------------------------------------

create or replace function public.prevent_privilege_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null then
    return new;
  end if;

  if new.user_id is distinct from old.user_id then
    raise exception 'Não é permitido alterar o vínculo do perfil com a conta de autenticação'
      using errcode = '42501';
  end if;

  if new.is_admin is distinct from old.is_admin
     and not public.is_admin(auth.uid()) then
    raise exception 'Apenas administradores podem alterar privilégio administrativo'
      using errcode = '42501';
  end if;

  if (new.bloqueado_em is distinct from old.bloqueado_em
      or new.bloqueio_motivo is distinct from old.bloqueio_motivo)
     and not public.is_admin(auth.uid()) then
    raise exception 'Apenas administradores podem alterar o status de bloqueio da conta'
      using errcode = '42501';
  end if;

  return new;
end;
$$;


-- -----------------------------------------------------------------------------
-- aceitar_solicitacao — data_aceite, bloqueio, auditoria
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

  if public.conta_bloqueada(v_ator) then
    raise exception 'Sua conta está bloqueada. Entre em contato com a administração.'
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
     set doador_id   = v_ator,
         status      = 'aceita',
         data_aceite = now()
   where s.id            = p_solicitacao_id
     and s.status        = 'pendente'
     and s.doador_id     is null
     and s.consumidor_id <> v_ator
  returning * into v_linha;

  if v_linha.id is not null then
    perform public.registrar_audit_log(
      'solicitacao_aceita',
      v_ator,
      'solicitacao',
      v_linha.id,
      jsonb_build_object('doador_id', v_ator, 'consumidor_id', v_linha.consumidor_id)
    );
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
-- cancelar_solicitacao — motivo obrigatório para admin + auditoria
-- -----------------------------------------------------------------------------

drop function if exists public.cancelar_solicitacao(uuid);

create or replace function public.cancelar_solicitacao(
  p_solicitacao_id uuid,
  p_motivo text default null
)
returns public.solicitacoes
language plpgsql
security definer
set search_path = public
as $$
declare
  v_ator    uuid := auth.uid();
  v_atual   public.solicitacoes;
  v_linha   public.solicitacoes;
  v_prazo   constant interval := interval '15 days';
  v_motivo  text := nullif(trim(coalesce(p_motivo, '')), '');
  v_admin   boolean;
begin
  if v_ator is null then
    raise exception 'É necessário estar autenticado para cancelar uma solicitação'
      using errcode = '42501';
  end if;

  select * into v_atual from public.solicitacoes where id = p_solicitacao_id;

  if v_atual.id is null then
    raise exception 'Solicitação não encontrada'
      using errcode = 'P0002';
  end if;

  if v_atual.status in ('entregue', 'cancelada') then
    raise exception 'Uma solicitação já finalizada não pode ser cancelada'
      using errcode = 'P0001';
  end if;

  v_admin := public.is_admin(v_ator);

  if v_admin then
    if v_motivo is null or length(v_motivo) < 10 then
      raise exception 'Informe o motivo do cancelamento administrativo (mínimo 10 caracteres)'
        using errcode = 'P0001';
    end if;

  elsif v_atual.consumidor_id = v_ator then
    if public.conta_bloqueada(v_ator) then
      raise exception 'Sua conta está bloqueada. Entre em contato com a administração.'
        using errcode = '42501';
    end if;

    if v_atual.status = 'pendente' then
      null;
    elsif v_atual.status = 'aceita' and v_atual.updated_at < now() - v_prazo then
      null;
    else
      raise exception 'Esta solicitação já foi aceita por um doador. O cancelamento só fica disponível após 15 dias sem movimentação.'
        using errcode = 'P0001';
    end if;

  else
    raise exception 'Você não tem permissão para cancelar esta solicitação'
      using errcode = '42501';
  end if;

  update public.solicitacoes
     set status              = 'cancelada',
         cancelamento_motivo = case when v_admin then v_motivo else cancelamento_motivo end
   where id = p_solicitacao_id
  returning * into v_linha;

  perform public.registrar_audit_log(
    'solicitacao_cancelada',
    v_ator,
    'solicitacao',
    v_linha.id,
    jsonb_build_object(
      'status_anterior', v_atual.status,
      'motivo', v_motivo,
      'admin', v_admin
    )
  );

  return v_linha;
end;
$$;

comment on function public.cancelar_solicitacao(uuid, text) is
  'Cancela solicitação. Admin exige motivo. Consumidor: pendente ou RN06. Registra audit_log.';

revoke all on function public.cancelar_solicitacao(uuid, text) from public;
grant execute on function public.cancelar_solicitacao(uuid, text) to authenticated;


-- -----------------------------------------------------------------------------
-- registrar_compra — bloqueio + auditoria
-- -----------------------------------------------------------------------------

create or replace function public.registrar_compra(p_solicitacao_id uuid)
returns public.solicitacoes
language plpgsql
security definer
set search_path = public
as $$
declare
  v_ator  uuid := auth.uid();
  v_linha public.solicitacoes;
begin
  if v_ator is null then
    raise exception 'É necessário estar autenticado'
      using errcode = '42501';
  end if;

  if public.conta_bloqueada(v_ator) then
    raise exception 'Sua conta está bloqueada. Entre em contato com a administração.'
      using errcode = '42501';
  end if;

  perform public.pode_gerenciar_doacao(p_solicitacao_id, v_ator);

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

  perform public.registrar_audit_log(
    'compra_registrada',
    v_ator,
    'solicitacao',
    v_linha.id,
    jsonb_build_object('data_compra', v_linha.data_compra)
  );

  return v_linha;
end;
$$;


-- -----------------------------------------------------------------------------
-- registrar_envio — bloqueio + auditoria (assinatura Fase 4)
-- -----------------------------------------------------------------------------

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

  if public.conta_bloqueada(v_ator) then
    raise exception 'Sua conta está bloqueada. Entre em contato com a administração.'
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

  perform public.registrar_audit_log(
    'envio_registrado',
    v_ator,
    'solicitacao',
    v_linha.id,
    jsonb_build_object(
      'meio_envio', v_meio,
      'codigo_rastreio', v_codigo,
      'observacao_envio', v_observacao
    )
  );

  return v_linha;
end;
$$;


-- -----------------------------------------------------------------------------
-- confirmar_recebimento — auditoria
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
    raise exception 'Apenas o consumidor ou um administrador pode confirmar o recebimento'
      using errcode = '42501';
  end if;

  update public.solicitacoes
     set status       = 'entregue',
         data_entrega = now()
   where id     = p_solicitacao_id
     and status = 'enviada'
  returning * into v_linha;

  if v_linha.id is null then
    raise exception 'Só é possível confirmar recebimento de solicitações com status enviada'
      using errcode = 'P0001';
  end if;

  perform public.registrar_audit_log(
    'recebimento_confirmado',
    v_ator,
    'solicitacao',
    v_linha.id,
    jsonb_build_object('data_entrega', v_linha.data_entrega)
  );

  return v_linha;
end;
$$;


-- -----------------------------------------------------------------------------
-- registrar_avaliacao — auditoria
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
  v_papel      text;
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

    v_papel := 'consumidor';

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

    v_papel := 'doador';

  else
    raise exception 'Você não tem permissão para avaliar esta solicitação'
      using errcode = '42501';
  end if;

  perform public.registrar_audit_log(
    'avaliacao_registrada',
    v_ator,
    'solicitacao',
    v_linha.id,
    jsonb_build_object('papel', v_papel, 'nota', p_nota)
  );

  return v_linha;
end;
$$;


-- -----------------------------------------------------------------------------
-- RF10-B — listar usuários (admin)
-- -----------------------------------------------------------------------------

create or replace function public.listar_usuarios_admin(
  p_limite int default 50,
  p_offset int default 0,
  p_busca  text default null
)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_ator uuid := auth.uid();
  v_busca text := nullif(trim(coalesce(p_busca, '')), '');
  v_total int;
  v_usuarios jsonb;
begin
  if v_ator is null then
    raise exception 'É necessário estar autenticado'
      using errcode = '42501';
  end if;

  if not public.is_admin(v_ator) then
    raise exception 'Apenas administradores podem listar usuários'
      using errcode = '42501';
  end if;

  select count(*)::int into v_total
    from public.profiles p
   where v_busca is null
      or p.email ilike '%' || v_busca || '%'
      or p.nome_completo ilike '%' || v_busca || '%';

  select coalesce(jsonb_agg(row_to_json(u)), '[]'::jsonb)
    into v_usuarios
    from (
      select
        p.user_id,
        p.email,
        p.nome_completo,
        p.tipo_usuario,
        p.is_admin,
        public.perfil_completo(p.user_id) as perfil_completo,
        p.bloqueado_em,
        p.bloqueio_motivo,
        p.created_at
      from public.profiles p
      where v_busca is null
         or p.email ilike '%' || v_busca || '%'
         or p.nome_completo ilike '%' || v_busca || '%'
      order by p.created_at desc
      limit greatest(p_limite, 1)
      offset greatest(p_offset, 0)
    ) u;

  return jsonb_build_object('total', v_total, 'usuarios', v_usuarios);
end;
$$;

comment on function public.listar_usuarios_admin(int, int, text) is
  'RF10-B — listagem paginada de usuários para administradores.';

revoke all on function public.listar_usuarios_admin(int, int, text) from public;
grant execute on function public.listar_usuarios_admin(int, int, text) to authenticated;


-- -----------------------------------------------------------------------------
-- RF10-C — listar auditoria (admin)
-- -----------------------------------------------------------------------------

create or replace function public.listar_auditoria_admin(
  p_limite  int default 100,
  p_offset  int default 0,
  p_evento  text default null
)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  v_ator uuid := auth.uid();
  v_evento text := nullif(trim(coalesce(p_evento, '')), '');
  v_total int;
  v_eventos jsonb;
begin
  if v_ator is null then
    raise exception 'É necessário estar autenticado'
      using errcode = '42501';
  end if;

  if not public.is_admin(v_ator) then
    raise exception 'Apenas administradores podem ver a auditoria'
      using errcode = '42501';
  end if;

  select count(*)::int into v_total
    from public.audit_log a
   where v_evento is null or a.evento = v_evento;

  select coalesce(jsonb_agg(row_to_json(e)), '[]'::jsonb)
    into v_eventos
    from (
      select
        a.id,
        a.evento,
        a.ator_id,
        p.nome_completo as ator_nome,
        p.email as ator_email,
        a.alvo_tipo,
        a.alvo_id,
        a.payload,
        a.created_at
      from public.audit_log a
      left join public.profiles p on p.user_id = a.ator_id
      where v_evento is null or a.evento = v_evento
      order by a.created_at desc
      limit greatest(p_limite, 1)
      offset greatest(p_offset, 0)
    ) e;

  return jsonb_build_object('total', v_total, 'eventos', v_eventos);
end;
$$;

comment on function public.listar_auditoria_admin(int, int, text) is
  'RF10-C — feed de auditoria filtrável para administradores.';

revoke all on function public.listar_auditoria_admin(int, int, text) from public;
grant execute on function public.listar_auditoria_admin(int, int, text) to authenticated;


-- -----------------------------------------------------------------------------
-- RN05 parcial — bloquear / desbloquear conta
-- -----------------------------------------------------------------------------

create or replace function public.bloquear_conta_admin(
  p_user_id uuid,
  p_motivo text
)
returns public.profiles
language plpgsql
security definer
set search_path = public
as $$
declare
  v_ator   uuid := auth.uid();
  v_motivo text := nullif(trim(coalesce(p_motivo, '')), '');
  v_linha  public.profiles;
begin
  if v_ator is null then
    raise exception 'É necessário estar autenticado'
      using errcode = '42501';
  end if;

  if not public.is_admin(v_ator) then
    raise exception 'Apenas administradores podem bloquear contas'
      using errcode = '42501';
  end if;

  if p_user_id = v_ator then
    raise exception 'Você não pode bloquear a própria conta'
      using errcode = 'P0001';
  end if;

  if public.is_admin(p_user_id) then
    raise exception 'Não é permitido bloquear outra conta administradora'
      using errcode = 'P0001';
  end if;

  if v_motivo is null or length(v_motivo) < 10 then
    raise exception 'Informe o motivo do bloqueio (mínimo 10 caracteres)'
      using errcode = 'P0001';
  end if;

  update public.profiles
     set bloqueado_em   = now(),
         bloqueio_motivo = v_motivo
   where user_id = p_user_id
  returning * into v_linha;

  if v_linha.user_id is null then
    raise exception 'Usuário não encontrado'
      using errcode = 'P0002';
  end if;

  perform public.registrar_audit_log(
    'conta_bloqueada',
    v_ator,
    'profile',
    p_user_id,
    jsonb_build_object('motivo', v_motivo)
  );

  return v_linha;
end;
$$;

comment on function public.bloquear_conta_admin(uuid, text) is
  'RN05 parcial — bloqueia conta de usuário não-admin com motivo obrigatório.';

revoke all on function public.bloquear_conta_admin(uuid, text) from public;
grant execute on function public.bloquear_conta_admin(uuid, text) to authenticated;


create or replace function public.desbloquear_conta_admin(p_user_id uuid)
returns public.profiles
language plpgsql
security definer
set search_path = public
as $$
declare
  v_ator  uuid := auth.uid();
  v_linha public.profiles;
begin
  if v_ator is null then
    raise exception 'É necessário estar autenticado'
      using errcode = '42501';
  end if;

  if not public.is_admin(v_ator) then
    raise exception 'Apenas administradores podem desbloquear contas'
      using errcode = '42501';
  end if;

  update public.profiles
     set bloqueado_em    = null,
         bloqueio_motivo = null
   where user_id = p_user_id
  returning * into v_linha;

  if v_linha.user_id is null then
    raise exception 'Usuário não encontrado'
      using errcode = 'P0002';
  end if;

  perform public.registrar_audit_log(
    'conta_desbloqueada',
    v_ator,
    'profile',
    p_user_id,
    '{}'::jsonb
  );

  return v_linha;
end;
$$;

comment on function public.desbloquear_conta_admin(uuid) is
  'RN05 parcial — remove bloqueio administrativo de conta.';

revoke all on function public.desbloquear_conta_admin(uuid) from public;
grant execute on function public.desbloquear_conta_admin(uuid) to authenticated;
