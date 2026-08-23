-- =============================================================================
-- FASE 1 — SEC-01: impedir auto-promoção a administrador
-- =============================================================================
--
-- Problema
-- --------
-- A policy "Users can update their own profile" (migration 20250908140506)
-- declara apenas USING (auth.uid() = user_id). Ela restringe QUAL LINHA pode ser
-- alterada, mas não QUAIS COLUNAS. A coluna is_admin foi adicionada dois meses
-- depois (migration 20251105131417) sem revisitar a policy.
--
-- Resultado: qualquer usuário autenticado podia executar
--   PATCH /rest/v1/profiles?user_id=eq.<seu-uuid>  { "is_admin": true }
-- direto contra a API REST, sem passar pela interface.
--
-- Nota: a troca de user_id já era bloqueada, porque na ausência de WITH CHECK o
-- PostgreSQL reaplica a expressão USING à linha resultante. Ainda assim o
-- congelamento é reforçado abaixo, por defesa em profundidade.
--
-- Correção
-- --------
-- Trigger BEFORE UPDATE que rejeita alteração de is_admin quando o autor da
-- operação não é administrador. Mantém is_admin em profiles, o que preserva a
-- possibilidade de uma futura tela administrativa promover outros usuários.
--
-- Rastreabilidade: docs/audit/AUDITORIA-TECNICA.md § SEC-01
-- =============================================================================


-- -----------------------------------------------------------------------------
-- Helper: verificação de privilégio administrativo
-- -----------------------------------------------------------------------------
-- SECURITY DEFINER é necessário para que a função possa ser chamada de dentro de
-- policies de RLS de outras tabelas sem disparar recursão sobre as policies de
-- profiles. search_path fixo evita sequestro de resolução de nomes.

create or replace function public.is_admin(p_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select coalesce(
    (select p.is_admin from public.profiles p where p.user_id = p_user_id),
    false
  );
$$;

comment on function public.is_admin(uuid) is
  'Indica se o usuário é administrador. SECURITY DEFINER para uso seguro dentro de policies de RLS.';

revoke all on function public.is_admin(uuid) from public;
grant execute on function public.is_admin(uuid) to authenticated;


-- -----------------------------------------------------------------------------
-- Trigger: bloqueio de escalonamento de privilégio
-- -----------------------------------------------------------------------------

create or replace function public.prevent_privilege_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  -- Operações sem contexto de usuário autenticado (SQL Editor, service_role,
  -- rotinas de manutenção) são administrativas por natureza. Usuários anônimos
  -- não alcançam este ponto: a policy de UPDATE de profiles exige
  -- auth.uid() = user_id, que é falso quando auth.uid() é nulo.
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

  return new;
end;
$$;

comment on function public.prevent_privilege_escalation() is
  'Impede que um usuário altere o próprio is_admin ou desvincule o perfil da conta de autenticação.';

drop trigger if exists prevent_privilege_escalation_trigger on public.profiles;

create trigger prevent_privilege_escalation_trigger
before update on public.profiles
for each row
execute function public.prevent_privilege_escalation();
