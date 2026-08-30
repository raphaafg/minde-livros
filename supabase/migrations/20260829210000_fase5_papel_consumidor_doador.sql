-- =============================================================================
-- Papel de conta: consumidor não doa, doador não solicita
-- =============================================================================
--
-- Problema
-- --------
-- A policy "Consumidores podem criar suas próprias solicitações" exige apenas
--   auth.uid() = consumidor_id
-- Não consulta `tipo_usuario`. Qualquer autenticado — inclusive doador —
-- consegue INSERT na própria linha via API REST ou pela tela /solicitar, que
-- só checava login e perfil completo.
--
-- O inverso (consumidor aceitar doação) já é recusado por `aceitar_solicitacao`
-- (`is_doador()`). O vazamento restante é de oferta: URL, rodapé e Home.
--
-- Um segundo furo: `tipo_usuario` podia ser alterado por PATCH no próprio
-- perfil. Sem congelar o campo, o INSERT abaixo seria contornável.
--
-- Correção
-- --------
-- 1. `is_consumidor(uuid)`, simétrico a `is_doador`.
-- 2. WITH CHECK do INSERT passa a exigir o papel, não só a identidade.
-- 3. Trigger BEFORE INSERT com mensagem clara (RLS sozinha devolve política
--    genérica, inútil para o usuário).
-- 4. `tipo_usuario` congelado após o cadastro para quem está autenticado.
--    service_role / SQL Editor (auth.uid() nulo) continuam podendo corrigir.
--
-- Admin não atravessa o INSERT: supervisão é `/admin`, não solicitar no lugar
-- do consumidor. `is_admin` continua liberando a área do doador (já era).
-- =============================================================================


-- -----------------------------------------------------------------------------
-- Helper: verificação de papel de consumidor
-- -----------------------------------------------------------------------------

create or replace function public.is_consumidor(p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select p.tipo_usuario = 'consumidor' from public.profiles p where p.user_id = p_user_id),
    false
  );
$$;

comment on function public.is_consumidor(uuid) is
  'Indica se o usuário está cadastrado como consumidor. SECURITY DEFINER para uso seguro dentro de policies de RLS.';

revoke all on function public.is_consumidor(uuid) from public;
grant execute on function public.is_consumidor(uuid) to authenticated;


-- -----------------------------------------------------------------------------
-- INSERT: identidade + papel
-- -----------------------------------------------------------------------------

drop policy if exists "Consumidores podem criar suas próprias solicitações" on public.solicitacoes;

create policy "Consumidores podem criar suas próprias solicitações"
on public.solicitacoes
for insert
to authenticated
with check (
  auth.uid() = consumidor_id
  and public.is_consumidor(auth.uid())
);


-- -----------------------------------------------------------------------------
-- Trigger: recusa com mensagem de domínio, não só RLS genérica
-- -----------------------------------------------------------------------------

create or replace function public.enforce_consumidor_papel_solicitacao()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if not public.is_consumidor(NEW.consumidor_id) then
    raise exception 'Apenas consumidores podem solicitar livros'
      using errcode = 'P0001';
  end if;
  return NEW;
end;
$$;

comment on function public.enforce_consumidor_papel_solicitacao() is
  'Impede INSERT em solicitacoes quando o titular não é consumidor. A policy de RLS é a fronteira; este trigger só torna a recusa compreensível.';

drop trigger if exists enforce_consumidor_papel_solicitacao on public.solicitacoes;

create trigger enforce_consumidor_papel_solicitacao
  before insert on public.solicitacoes
  for each row
  execute function public.enforce_consumidor_papel_solicitacao();


-- -----------------------------------------------------------------------------
-- Congelar tipo_usuario após o cadastro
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

  -- Uma conta, um papel. Trocar o tipo pelo PATCH do próprio perfil reabriria
  -- o INSERT de solicitações (doador → consumidor) sem novo cadastro.
  if new.tipo_usuario is distinct from old.tipo_usuario then
    raise exception 'O tipo de usuário é definido no cadastro e não pode ser alterado'
      using errcode = '42501';
  end if;

  return new;
end;
$$;
