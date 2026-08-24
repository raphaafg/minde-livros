# Resultados — Parte A (inventário Supabase)

**Data:** 24/08/2026  
**Projeto:** `idzgjclqlrcascegdxyl`  
**Executor:** Raphael  
**Status das migrations da Fase 1:** **não aplicadas** (confirmado por A7)

---

## Sumário executivo

O banco em produção **reflete fielmente as migrations versionadas**. Não há sinal de:

- policies criadas pelo painel fora do repositório;
- tabela `livros` órfã (MIG-01 não se manifesta aqui);
- colunas extras não documentadas;
- funções RPC da Fase 1 (`aceitar_solicitacao`, `cancelar_solicitacao`, `is_admin`, `is_doador`).

**Conclusão:** os `DROP POLICY` das migrations da Fase 1 podem ser aplicados **sem ajuste prévio**, desde que A1 confirme os nomes exatos das policies (usuário reportou A1–A3 como esperado).

**Próximo passo obrigatório:** Parte B — especialmente **B4** (aceite via PATCH) e **B1/B3** (exploração das falhas).

---

## Resultados por check

| Check | Resultado | Conclusão |
|---|---|---|
| A1 | Conforme esperado (reportado) | Baseline alinhada às migrations; sem policy fantasma conhecida |
| A2 | Conforme esperado (reportado) | RLS ativa em `profiles` e `solicitacoes` |
| A3 | Conforme esperado (reportado) | Apenas `profiles` e `solicitacoes` |
| A4 | 12 colunas em `profiles`, 22 em `solicitacoes` | Schema idêntico às migrations; `is_admin` presente |
| A5 | 7 constraints | `tipo_usuario` CHECK ok; **sem CHECK em `status`** (SEC-03 → Fase 2); avaliações 1–5 ok |
| A6 | 4 triggers, todos `habilitado = O` | RN01, `handle_new_user` e `updated_at` operacionais |
| A7 | 3 funções apenas | Fase 1 ainda não deployada no banco |
| A8 | Grants completos para `anon`/`authenticated`/`service_role` | Padrão Supabase; **RLS é o limite efetivo**, não os grants de tabela |
| A9 | 1 perfil, 1 admin, 1 solicitação `pendente`, 0 com doador | Dados reais mínimos; vocabulário de status limpo |

---

## Detalhes relevantes

### A4 — Schema

Nenhuma divergência detectada em relação a [`src/integrations/supabase/types.ts`](../../src/integrations/supabase/types.ts) e às migrations em [`supabase/migrations/`](../../supabase/migrations/).

Campos sensíveis presentes e nullable conforme desenhado: `endereco` (JSONB), `telefone`, metadados do livro em `solicitacoes`.

### A5 — Constraints

Confirmado para a Fase 2:

```text
solicitacoes.status → TEXT NOT NULL DEFAULT 'pendente', sem CHECK
```

Valores válidos hoje dependem exclusivamente do frontend — exatamente o achado SEC-03 da auditoria.

### A7 — Funções (baseline pré-Fase 1)

| Função | security_definer | search_path |
|---|---|---|
| `check_monthly_request_limit` | true | public |
| `handle_new_user` | true | public |
| `update_updated_at_column` | false | public |

Após aplicar a Fase 1, A7 deve listar também: `is_admin`, `is_doador`, `aceitar_solicitacao`, `cancelar_solicitacao`, `prevent_privilege_escalation`.

### A8 — Grants vs RLS

`authenticated` possui privilégio de `DELETE` e `UPDATE` em nível de tabela, mas **não existem policies de DELETE** em nenhuma tabela. Isso é coerente com SEC-09: a operação é negada pela ausência de policy, não pela revogação de grant.

Implicação: a Fase 1 não precisa revogar grants; basta remover policies de UPDATE genérico e expor RPCs.

### A9 — Dados atuais

| Métrica | Valor |
|---|---|
| Perfis | 1 |
| Administradores (`is_admin = true`) | 1 |
| Solicitações | 1 |
| Com doador atribuído | 0 |
| Status distintos | apenas `pendente` (1) |

**Cuidado na Parte B:** a solicitação existente é dado real. Testes destrutivos (B3) devem usar **contas de teste** e solicitações criadas por elas — não alterar a solicitação de produção sem reversão explícita.

**Cuidado com B1:** existe 1 admin real. Após aplicar SEC-01, confirmar que esse admin foi concedido via SQL Editor (legítimo), não via exploit B1.

---

## Achados confirmados (auditoria × banco real)

| ID | Achado | Status pós-Parte A |
|---|---|---|
| SEC-03 | `status` sem CHECK | **Confirmado** — Fase 2 |
| MIG-01 | Cadeia de migrations quebrada | **Não manifesto** em produção (sem `livros`) |
| RN01 | Trigger mensal | **Confirmado ativo** (A6) |
| Fase 1 pendente | RPCs ausentes | **Confirmado** (A7) |

### Bloqueio operacional Parte B (24/08/2026)

| ID | Achado | Impacto |
|---|---|---|
| INT-01 | Google Books retorna erro na UI (`Erro ao buscar livros`) | Impede criar solicitação via `/solicitar`; **não impede** B1–B8 — usar INSERT SQL (ver `supabase-validacao.md` § B0.2) |

Contas de teste criadas: `teste.consumidor+minde@gmail.com`, `teste.doador+minde@gmail.com`.

Achados que **só a Parte B confirma** (explorabilidade):

| ID | Teste |
|---|---|
| SEC-01 | B1 |
| SEC-02 | B3 |
| SEC-04 | B4 |
| SEC-07 | B5 |
| SEC-06 | B6 |

---

## Registro atualizado (Parte A completa)

| Teste | Data | Resultado | Observação |
|---|---|---|---|
| A1 policies | 24/08/2026 | OK | Conforme migrations |
| A2 RLS | 24/08/2026 | OK | |
| A3 tabelas | 24/08/2026 | OK | Sem `livros` |
| A4 colunas | 24/08/2026 | OK | Schema alinhado |
| A5 constraints | 24/08/2026 | OK | Sem CHECK em `status` |
| A6 triggers | 24/08/2026 | OK | Todos habilitados |
| A7 funções | 24/08/2026 | OK | Fase 1 não aplicada |
| A8 grants | 24/08/2026 | OK | Padrão Supabase |
| A9 dados | 24/08/2026 | OK | 1 pendente, 1 admin |

Parte B: **pendente**
