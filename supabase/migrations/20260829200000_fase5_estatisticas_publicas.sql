-- =============================================================================
-- Fase 5 — Bloco 5.3
-- Estatísticas públicas da Home
--
-- A Home exibia números inventados ("1.2K+ pedidos", "850+ doadores").
-- Esta função devolve os valores reais.
--
-- Diferente de `obter_estatisticas_admin()`, que exige `is_admin`, esta é
-- acessível sem autenticação — a Home é a página de entrada de visitantes.
--
-- Segurança: retorna apenas contagens agregadas. Nenhuma linha, identificador
-- ou dado pessoal é exposto, o que mantém o princípio da necessidade (LGPD).
-- `security definer` é necessário porque um visitante anônimo não tem, via RLS,
-- permissão de leitura sobre `solicitacoes` nem `profiles`.
-- =============================================================================

create or replace function public.obter_estatisticas_publicas()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select jsonb_build_object(
    'total_solicitacoes', (
      select count(*)::int from public.solicitacoes
    ),
    'total_entregues', (
      select count(*)::int from public.solicitacoes where status = 'entregue'
    ),
    'total_consumidores', (
      select count(*)::int from public.profiles where tipo_usuario = 'consumidor'
    ),
    'total_doadores', (
      select count(*)::int from public.profiles where tipo_usuario = 'doador'
    )
  );
$$;

comment on function public.obter_estatisticas_publicas() is
  'Fase 5 — contagens agregadas para a Home. Sem dados pessoais; acessível sem autenticação.';

revoke all on function public.obter_estatisticas_publicas() from public;
grant execute on function public.obter_estatisticas_publicas() to anon;
grant execute on function public.obter_estatisticas_publicas() to authenticated;
