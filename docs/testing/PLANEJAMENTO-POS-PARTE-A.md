# Planejamento — pós Parte A (aguardando Parte B)

**Atualizado:** 24/08/2026  
**Pré-requisito cumprido:** inventário do banco (Parte A)  
**Bloqueio atual:** Parte B não executada — **nenhuma migration deve ser aplicada nem código alterado até concluir B e alinhar decisões**

---

## O que a Parte A já nos permite afirmar

1. **Aplicar as migrations da Fase 1 sem descobrir policy fantasma** — A1–A3 batem com o repositório.
2. **Os `DROP POLICY` com nomes fixos são suficientes** — não há evidência de policies extras no painel.
3. **A Fase 1 ainda não está no banco** — A7 lista só 3 funções; o frontend já chama RPCs que **ainda não existem** em produção. Até aplicar as migrations, aceitar/cancelar pela UI **vai falhar** (comportamento esperado pós-deploy do código sem SQL).
4. **SEC-03 permanece para a Fase 2** — A5 confirma ausência de CHECK em `status`; A9 mostra vocabulário limpo (`pendente` apenas).
5. **Dados mínimos e sensíveis** — 1 admin, 1 solicitação real pendente; Parte B exige contas de teste isoladas.

---

## Sequência obrigatória (não pular etapas)

```text
[FEITO]  Parte A — inventário SQL
    ↓
[AGORA]  Parte B — reproduzir falhas (contas de teste)
    ↓
[DECISÃO] Revisar B4 + resultados com engenharia
    ↓
[EXEC]   Aplicar 2 migrations da Fase 1 no SQL Editor
    ↓
[EXEC]   Re-executar A7 (confirmar 8 funções/triggers novos)
    ↓
[EXEC]   Parte C — regressão (C1–C14)
    ↓
[EXEC]   Smoke test na UI (/doar → aceitar)
    ↓
[FEITO?] Fase 1 encerrada → iniciar Fase 2
```

---

## Parte B — ordem recomendada e o que cada teste decide

### Bloqueio conhecido — busca Google Books

Em 24/08/2026 a UI `/solicitar` retornou **"Erro ao buscar livros"** (Google Books sem API key / rate limit / rede). **Não impede a Parte B.**

Use o desvio documentado em [`supabase-validacao.md`](supabase-validacao.md) § B0.2: criar solicitação de teste via `INSERT` no SQL Editor.

Contas já criadas:

| Papel | Email |
|---|---|
| Consumidor | `teste.consumidor+minde@gmail.com` |
| Doador | `teste.doador+minde@gmail.com` |

Use **contas de teste**. Não use a conta admin real para B1–B3.

| Ordem | Teste | O que valida | Resultado esperado (pré-correção) | Se diferente… |
|---|---|---|---|---|
| 1 | **B0** | Preparar ambiente | Contas + 1 solicitação de teste (UI **ou** SQL) | — |
| 2 | **B7** | RN01 (controle) | 2ª solicitação no mês bloqueada | Ambiente inválido; parar |
| 3 | **B1** | SEC-01 | PATCH `is_admin: true` **funciona** | Já protegido? Investigar |
| 4 | **B2** | Controle negativo | PATCH `user_id` **falha** | Revisar análise de policies |
| 5 | **B3** | SEC-02 | Consumidor altera status/doador **funciona** | SEC-02 não explorável |
| 6 | **B4** | SEC-04 | PATCH aceite retorna **`[]`** | Se retornar objeto → policy não versionada; **parar e reportar** |
| 7 | **B5** | SEC-07 | Qualquer autenticado lê pendentes | Baseline de exposição |
| 8 | **B6** | SEC-06 | Admin não cancela/lê tudo via API | UI promete o que RLS nega |
| 9 | **B8** | Limpeza | Remover dados de teste | — |

### Teste decisivo: B4

```text
Se B4 retorna []  →  aceite nunca funcionou; migrations da Fase 1 corrigem via RPC.
Se B4 retorna objeto  →  existe policy/fluxo não versionado; ajustar migration antes de aplicar.
```

Documentar resultado textualmente na tabela em [`supabase-validacao.md`](supabase-validacao.md).

---

## Após Parte B — checklist de aplicação (não executar ainda)

### 1. Aplicar migrations (ordem fixa)

No SQL Editor do Supabase, executar na ordem:

1. [`20260823120000_fase1_bloqueia_autopromocao_admin.sql`](../../supabase/migrations/20260823120000_fase1_bloqueia_autopromocao_admin.sql)
2. [`20260823120100_fase1_autorizacao_solicitacoes.sql`](../../supabase/migrations/20260823120100_fase1_autorizacao_solicitacoes.sql)

### 2. Verificação imediata pós-SQL

Repetir **A7** — deve listar:

- `is_admin(uuid)`
- `is_doador(uuid)`
- `aceitar_solicitacao(uuid)`
- `cancelar_solicitacao(uuid)`
- `prevent_privilege_escalation()` (trigger function)

Repetir **A1** — policies de UPDATE em `solicitacoes` devem **sumir**; nova policy de admin SELECT deve aparecer.

### 3. Parte C — mínimo obrigatório

| Check | Exigido |
|---|---|
| C1 | Auto-promoção admin falha |
| C2 | PATCH genérico em solicitação falha |
| C3 | `aceitar_solicitacao` funciona |
| C4 | Segundo doador falha |
| C9 | Admin cancela solicitação de terceiro |
| C11 | Consumidor não lê pendentes alheias |
| C13 | RN01 sem regressão |
| C14 | UI: solicitar → aceitar ponta a ponta |

RN06: testar com `updated_at` envelhecido (16 dias) — roteiro em [`supabase-validacao.md`](supabase-validacao.md).

### 4. Pós-validação (repositório)

- Regenerar tipos: `supabase gen types typescript` (substituir edição manual em `types.ts`)
- Atualizar [`FASE-1-CORRECOES.md`](../audit/FASE-1-CORRECOES.md) status para **validado**
- Commit de documentação dos resultados B + C (se aplicável)

---

## Decisões em aberto (discutir após Parte B)

Estas **não bloqueiam** aplicar a Fase 1, mas devem ser alinhadas antes da Fase 2:

| Tema | Contexto | Quando decidir |
|---|---|---|
| Admin legítimo | A9 mostra 1 admin; confirmar origem pós-B1 | Após B1 |
| Dado real na Parte B | 1 solicitação pendente de produção | Usar só contas/solicitações de teste |
| PERF-01 | Imagem 1,8 MB no build | Paralelo, não bloqueia segurança |
| `package-lock.json` | Modificado localmente, fora dos commits | Higiene git antes do push |
| Fase 2 — CHECK `status` | A9 só tem `pendente`; migration segura | Após Fase 1 validada |

---

## Fase 2 (preview — não iniciar ainda)

Escopo previsto após Fase 1 **validada** (Parte C ok):

1. `CHECK` constraint em `solicitacoes.status` (6 valores + `cancelada`)
2. Tipo `SolicitacaoStatus` no TypeScript
3. Funções de transição: `registrar_compra`, `registrar_envio`, `confirmar_recebimento`
4. BUG-01 (contagem dashboard), BUG-04 (erros silenciados)
5. Atualizar RF04 no DRS (CONFLITO-02)

---

## Critério de “Fase 1 concluída”

Todas as condições:

- [x] Parte B documentada (B1, B3, B4, B5)
- [x] Migrations aplicadas sem erro
- [x] RPCs confirmadas na prática (C3)
- [x] Parte C mínima aprovada (C1, C2, C3)
- [x] C11 (SEC-07) e C14 (UI) aprovados
- [x] B8 limpeza (`0` solicitações de teste)
- [x] Documentação atualizada (inclui narrativa)

**Fase 1 encerrada (24/08/2026).** Próximo bloco: Fase 2.

Ver: [`NARRATIVA-VALIDACAO-FASE-1.md`](NARRATIVA-VALIDACAO-FASE-1.md).
