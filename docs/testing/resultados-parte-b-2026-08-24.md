# Resultados — Parte B (reprodução das falhas)

**Data:** 24/08/2026  
**Projeto:** `idzgjclqlrcascegdxyl`  
**Executor:** Raphael  
**Migrations Fase 1:** ainda **não** aplicadas

---

## Contas e dados de teste

| Papel | Email | UID (sessão) |
|---|---|---|
| Consumidor | `teste.consumidor+minde@gmail.com` | `d5472029-f951-4aff-ab97-d03e74607f68` |
| Doador | `teste.doador+minde@gmail.com` | `da0799cd-8259-4c68-ac50-cfde3a677fa6` |

| Item | Valor |
|---|---|
| Solicitação de teste | `1ca3b61b-d0df-4ab6-9cea-c3eabefb2dfb` |
| Criação | SQL (desvio B0.2 — Google Books 429) |

---

## Resultados

| Teste | Resultado | Interpretação |
|---|---|---|
| **B1** SEC-01 | `HTTP 200` promovendo `is_admin: true` (revertido) | **Vulnerável** — auto-promoção possível |
| **B3** SEC-02 | `HTTP 200` alterando status/doador/rastreio/avaliação | **Vulnerável** — UPDATE genérico explorável |
| **B4** SEC-04 | `HTTP 200 []` ao aceitar como doador | **Confirmado** — zero linhas; aceite via PATCH não funciona |
| **B5** SEC-07 | `GET …/solicitacoes?status=eq.pendente` → **2 linhas** com `consumidor_id` + `justificativa` | **Vulnerável** — qualquer autenticado lê todas as pendentes |
| B5b (controle) | `GET …/profiles?select=…` → **1 linha** (próprio) | RLS de `profiles` ok — não resolve nome/email a partir do UUID |
| INT-01 Google Books | HTTP 429 no console | Rate limit; não bloqueia Parte B |

### B4 — conclusão decisiva

```text
PATCH /solicitacoes?id=eq.…  { doador_id, status: 'aceita' }
→ HTTP 200 []
```

Não há policy não versionada sustentando o aceite. As migrations da Fase 1 (`aceitar_solicitacao` RPC) são o caminho correto, **sem ajuste de DROP POLICY extra**.

---

## Pendentes — atualizado pós-Parte C

| Teste | Status |
|---|---|
| B5 | Feito (vulnerável pré-fix) |
| B7 | Não executado (opcional) |
| B8 | **Feito** — `0` solicitações de teste |

---

## Deploy e regressão — CONCLUÍDO (24/08/2026)

Migrations aplicadas; C1/C2/C3/C11/C14/B8 OK.  
Ver [`resultados-parte-c-2026-08-24.md`](resultados-parte-c-2026-08-24.md) e [`NARRATIVA-VALIDACAO-FASE-1.md`](NARRATIVA-VALIDACAO-FASE-1.md).
