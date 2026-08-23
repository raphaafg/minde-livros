-- =============================================================================
-- FASE 1 — Autorização e integridade de solicitacoes
-- SEC-02, SEC-04, SEC-05, SEC-06, SEC-07 e RN06 (nova regra)
-- =============================================================================
--
-- Problemas corrigidos
-- --------------------
-- SEC-02  As duas policies de UPDATE controlavam apenas a linha, não as colunas.
--         Um consumidor podia, na própria solicitação, definir doador_id = si
--         mesmo, saltar o status direto para 'entregue', preencher rastreio e
--         escrever a avaliação que pertence ao doador.
--
-- SEC-04  Nenhuma policy permitia reivindicar uma solicitação pendente: a policy
--         do doador exigia auth.uid() = doador_id, que é NULL antes do aceite.
--         O UPDATE afetava zero linhas e o PostgREST não retorna erro nesse caso,
--         então a interface exibia sucesso sem que nada acontecesse.
--
-- SEC-05  O aceite era um UPDATE sem condição de estado — dois doadores
--         simultâneos sobrescreviam um ao outro.
--
-- SEC-06  is_admin não concedia poder algum no banco; era só interface.
--
-- SEC-07  Qualquer usuário autenticado lia todas as solicitações pendentes, com
--         consumidor_id e o texto de justificativa (dado pessoal).
--
-- Estratégia
-- ----------
-- Remover o UPDATE genérico e expor operações de domínio explícitas como funções
-- SECURITY DEFINER, conforme §9, §30 e §40 da regra de engenharia. A partir daqui
-- nenhuma escrita em solicitacoes é possível pela API REST direta: toda transição
-- de estado passa por validação de ator, de estado atual e de transição.
--
-- Rastreabilidade: docs/audit/AUDITORIA-TECNICA.md §§ SEC-02, SEC-04, SEC-05,
-- SEC-06, SEC-07; docs/requirements/README.md (RN06)
-- =============================================================================


-- -----------------------------------------------------------------------------
-- Helper: verificação de papel de doador
-- -----------------------------------------------------------------------------

create or replace function public.is_doador(p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select p.tipo_usuario = 'doador' from public.profiles p where p.user_id = p_user_id),
    false
  );
$$;

comment on function public.is_doador(uuid) is
  'Indica se o usuário está cadastrado como doador. SECURITY DEFINER para uso seguro dentro de policies de RLS.';

revoke all on function public.is_doador(uuid) from public;
grant execute on function public.is_doador(uuid) to authenticated;


-- -----------------------------------------------------------------------------
-- SEC-02 — remover o UPDATE genérico
-- -----------------------------------------------------------------------------
-- Nenhuma policy de UPDATE permanece em solicitacoes. As mutações passam a
-- ocorrer exclusivamente pelas funções de domínio definidas ao final deste
-- arquivo, que executam com SECURITY DEFINER e validam ator, estado e transição.

drop policy if exists "Consumidores podem atualizar suas próprias solicitações" on public.solicitacoes;
drop policy if exists "Doadores podem atualizar solicitações que aceitaram"     on public.solicitacoes;


-- -----------------------------------------------------------------------------
-- SEC-07 — restringir a visibilidade das solicitações pendentes
-- -----------------------------------------------------------------------------
-- A policy anterior liberava toda solicitação pendente para qualquer usuário
-- autenticado, sem verificar se ele era doador. A justificativa costuma conter
-- informação sobre a situação socioeconômica do solicitante (§32 e §33 da regra
-- de engenharia: minimização e limitação de finalidade).
--
-- A interface já restringe a área do doador a tipo_usuario = 'doador' ou admin
-- (src/pages/Doar.tsx), portanto esta policy apenas alinha o banco ao
-- comportamento que a aplicação já pratica. Não há regressão funcional.

drop policy if exists "Doadores podem visualizar solicitações pendentes" on public.solicitacoes;

create policy "Doadores podem visualizar solicitações pendentes"
on public.solicitacoes
for select
to authenticated
using (
  auth.uid() = doador_id
  or (status = 'pendente' and public.is_doador(auth.uid()))
);


-- -----------------------------------------------------------------------------
-- SEC-06 — administrador passa a enxergar todas as solicitações
-- -----------------------------------------------------------------------------
-- Policies permissivas são combinadas com OR, então esta soma-se às existentes.

create policy "Administradores podem visualizar todas as solicitações"
on public.solicitacoes
for select
to authenticated
using (public.is_admin(auth.uid()));


-- -----------------------------------------------------------------------------
-- Operação de domínio: aceitar solicitação
-- SEC-04 (autorização) + SEC-05 (atomicidade)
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

  -- Transição atômica: as condições de estado fazem parte do próprio UPDATE.
  -- Sob READ COMMITTED, um segundo doador concorrente reavalia o WHERE depois do
  -- commit do primeiro, encontra a linha já com doador_id preenchido e não
  -- afeta nenhuma linha — o que cai no tratamento de erro abaixo.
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

  -- Nenhuma linha afetada: identificar o motivo e devolver mensagem acionável.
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

comment on function public.aceitar_solicitacao(uuid) is
  'Transição pendente -> aceita. Valida papel do ator, impede autoaceite e garante que apenas um doador consiga aceitar (SEC-04, SEC-05).';

revoke all on function public.aceitar_solicitacao(uuid) from public;
grant execute on function public.aceitar_solicitacao(uuid) to authenticated;


-- -----------------------------------------------------------------------------
-- Operação de domínio: cancelar solicitação
-- SEC-02 + SEC-06 + RN06
-- -----------------------------------------------------------------------------
--
-- RN06 (NOVA REGRA — não consta do DRS original)
-- Se o doador aceita e não movimenta a solicitação por 15 dias, o consumidor
-- pode cancelar. Sem isso, uma solicitação aceita e abandonada prenderia o
-- consumidor indefinidamente. Como o trigger de RN01 desconsidera solicitações
-- canceladas, o cancelamento devolve ao consumidor o direito de solicitar
-- novamente no mesmo mês.
--
-- A ausência de movimentação é medida por updated_at, que só é alterado pelas
-- operações de domínio desta migration e pelo trigger update_updated_at_column.

create or replace function public.cancelar_solicitacao(p_solicitacao_id uuid)
returns public.solicitacoes
language plpgsql
security definer
set search_path = public
as $$
declare
  v_ator   uuid := auth.uid();
  v_atual  public.solicitacoes;
  v_linha  public.solicitacoes;
  v_prazo  constant interval := interval '15 days';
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

  if public.is_admin(v_ator) then
    -- Administrador cancela qualquer solicitação ainda não finalizada.
    null;

  elsif v_atual.consumidor_id = v_ator then
    if v_atual.status = 'pendente' then
      null;
    elsif v_atual.status = 'aceita' and v_atual.updated_at < now() - v_prazo then
      null;  -- RN06
    else
      raise exception 'Esta solicitação já foi aceita por um doador. O cancelamento só fica disponível após 15 dias sem movimentação.'
        using errcode = 'P0001';
    end if;

  else
    raise exception 'Você não tem permissão para cancelar esta solicitação'
      using errcode = '42501';
  end if;

  update public.solicitacoes
     set status = 'cancelada'
   where id = p_solicitacao_id
  returning * into v_linha;

  return v_linha;
end;
$$;

comment on function public.cancelar_solicitacao(uuid) is
  'Cancela uma solicitação. Consumidor: apenas enquanto pendente, ou após 15 dias sem movimentação do doador (RN06). Administrador: qualquer solicitação não finalizada.';

revoke all on function public.cancelar_solicitacao(uuid) from public;
grant execute on function public.cancelar_solicitacao(uuid) to authenticated;
