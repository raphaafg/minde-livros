# Resultados — Parte C (regressão pós-Fase 1)

**Data:** 24/08/2026  
**Projeto:** `idzgjclqlrcascegdxyl`  
**Executor:** Raphael  
**Migrations:** aplicadas no SQL Editor (`20260823120000` + `20260823120100`)

Narrativa completa: [`NARRATIVA-VALIDACAO-FASE-1.md`](NARRATIVA-VALIDACAO-FASE-1.md).

---

## Resultados

### Núcleo obrigatório

| Teste | Resultado | Esperado | Status |
|---|---|---|---|
| **C1** auto-promoção admin | `HTTP 403` — `42501` "Apenas administradores podem alterar privilégio administrativo" | Bloquear | **OK** |
| **C2** PATCH genérico em solicitação | `HTTP 200 []` | Zero linhas | **OK** |
| **C3** `rpc('aceitar_solicitacao')` | Objeto com `status: "aceita"`, `doador_id` = doador de teste | Sucesso | **OK** |

### Detalhe C3

```text
id:            1ca3b61b-d0df-4ab6-9cea-c3eabefb2dfb
status:        aceita
doador_id:     da0799cd-8259-4c68-ac50-cfde3a677fa6  (teste.doador)
consumidor_id: d5472029-f951-4aff-ab97-d03e74607f68 (teste.consumidor)
```

### Extensão (UI + SEC-07 + limpeza)

| Teste | Resultado | Status |
|---|---|---|
| **C11** consumidor GET pendentes | `HTTP 200 []` — não vê pendentes alheias | **OK** |
| **C14** UI `/doar` → Aceitar Doação | Solicitação `9d647e63-…` ("Livro C14 — teste UI", `teste-c14`) ficou `aceita` | **OK** |
| **B8** limpeza | `DELETE` das solicitações de teste → `count = 0`; `is_admin = false` nos perfis teste | **OK** |

### C14 — como foi feito

1. Cancelar no SQL a solicitação `1ca3b61b-…` (já `aceita` pelo C3) para liberar RN01.
2. `INSERT` de nova pendente (`google_books_id = teste-c14`).
3. Login doador → `/doar` → **Aceitar Doação**.
4. Confirmação: status `aceita` na listagem pré-B8.

### B8 — estado final

Contas Auth de teste **mantidas**. Solicitações de teste **removidas** (`0` linhas).

---

## Comparativo antes × depois

| Achado | Antes (Parte B) | Depois (Parte C) |
|---|---|---|
| SEC-01 | B1 → `is_admin: true` | C1 → **403** |
| SEC-02 | B3 → manipulação ok | C2 → **[]** |
| SEC-04 | B4 → `[]` no PATCH | C3 RPC + **C14 UI** ok |
| SEC-07 | B5 → 2 pendentes para qualquer autenticado | C11 → consumidor **[]** |

---

## Não executado nesta sessão

| Teste | Nota |
|---|---|
| C4 | Corrida segundo doador — coberto pela atomicidade do `UPDATE` condicional |
| C13 | RN01 — trigger confirmado na Parte A; sem reteste formal |

---

## Conclusão

**Fase 1 concluída e validada** no Supabase: autorização de admin, remoção do UPDATE genérico, aceite via RPC (API e UI), restrição de leitura de pendentes, limpeza de dados de teste.

**Próximo:** Fase 2 — CHECK em `status` + máquina de estados (`registrar_compra`, `registrar_envio`, `confirmar_recebimento`).
