# Narrativa — Validação Fase 1 (24/08/2026)

Documento humano do caminho percorrido: auditoria → inventário → exploração → correção no banco → regressão → limpeza.

Para o roteiro técnico reutilizável, use [`supabase-validacao.md`](supabase-validacao.md).  
Para resultados tabulares: [Parte A](resultados-parte-a-2026-08-24.md), [Parte B](resultados-parte-b-2026-08-24.md), [Parte C](resultados-parte-c-2026-08-24.md).

---

## Contexto

Após a [auditoria técnica](../audit/AUDITORIA-TECNICA.md) e a implementação da [Fase 1](../audit/FASE-1-CORRECOES.md) no repositório (migrations + frontend com `rpc`), o código ainda **não** estava no banco. A regra do projeto exige validar o Supabase real antes de declarar a correção concluída — policies podem existir só no painel.

Projeto: `idzgjclqlrcascegdxyl`. Executor: Raphael.

---

## Linha do tempo

```text
Parte A  inventário SQL (somente leitura)
   ↓
Parte B  exploração das falhas (contas de teste + console)
   ↓
Deploy   duas migrations no SQL Editor
   ↓
Parte C  regressão (C1–C3, C11, C14)
   ↓
B8       limpeza dos dados de teste
```

---

## Parte A — O banco bate com as migrations?

**Objetivo:** descobrir se havia policy/função criada pelo painel e não versionada.

**Como:** consultas A1–A9 no SQL Editor.

**O que encontramos:**

- Só `profiles` e `solicitacoes`; sem tabela `livros`.
- Schema alinhado ao repositório; `is_admin` presente.
- Sem CHECK em `status` (SEC-03 fica para Fase 2).
- Triggers de RN01 e `handle_new_user` ativos.
- Funções da Fase 1 **ainda ausentes** — correção não deployada.
- 1 admin real, 1 solicitação `pendente` de produção.

**Decisão:** os `DROP POLICY` das migrations podiam ser aplicados sem ajuste prévio.

---

## Parte B — As falhas são exploráveis?

### Contas

| Papel | Email |
|---|---|
| Consumidor | `teste.consumidor+minde@gmail.com` |
| Doador | `teste.doador+minde@gmail.com` |

Confirmação de e-mail: o painel atual **não** tem botão “Confirm user”; usamos SQL `email_confirmed_at` ou desligar Confirm email.

### Bloqueio operacional — Google Books

A UI `/solicitar` falhou com **HTTP 429** (rate limit da API sem chave). Registrado como **INT-01**.

**Desvio:** criar solicitação de teste via `INSERT` no SQL Editor (`teste-manual-b0`), sem depender da busca.

### Helper no console

Script em `supabase-validacao.md`: lê sessão do `localStorage`, define `api()`, exige colar a chave **anon** (não deixar o placeholder).

### Resultados da exploração

| Teste | O que fizemos | Resultado |
|---|---|---|
| **B1** | PATCH `is_admin: true` no próprio perfil | **Vulnerável** — promoveu; revertido |
| **B3** | PATCH status/doador/rastreio na própria solicitação | **Vulnerável** — manipulação ok; revertido |
| **B4** | Doador PATCH aceite | **`HTTP 200 []`** — zero linhas; aceite nunca funcionou |
| **B5** | GET todas as pendentes | **2 linhas** com `consumidor_id` + justificativa; profiles só o próprio |

**Decisão decisiva (B4):** sem policy fantasma. Migrations com `aceitar_solicitacao` RPC são o caminho certo.

---

## Deploy das migrations

Ordem no SQL Editor (arquivo inteiro, um por query):

1. `20260823120000_fase1_bloqueia_autopromocao_admin.sql` — trigger anti-escalonamento + `is_admin()`
2. `20260823120100_fase1_autorizacao_solicitacoes.sql` — remove UPDATE genérico; RPCs; policies SELECT

Verificação: funções `is_admin`, `is_doador`, `aceitar_solicitacao`, `cancelar_solicitacao`, `prevent_privilege_escalation` presentes; sem policy UPDATE em `solicitacoes`.

---

## Parte C — A correção segura o que deveria?

| Teste | Como | Resultado |
|---|---|---|
| **C1** | Consumidor PATCH `is_admin: true` | **403** — mensagem do trigger |
| **C2** | Consumidor PATCH genérico na solicitação | **`[]`** |
| **C3** | Doador `POST /rpc/aceitar_solicitacao` | Objeto `status: aceita` |
| **C11** | Consumidor GET pendentes | **`[]`** (não vê alheias) |
| **C14** | UI `/doar` → Aceitar Doação | Solicitação `teste-c14` ficou **`aceita`** |

Para o C14: a solicitação da Parte B já estava `aceita`; cancelamos no SQL, inserimos `Livro C14 — teste UI`, doador aceitou na interface.

### Antes × depois (núcleo)

| Achado | Antes | Depois |
|---|---|---|
| SEC-01 | B1 promove admin | C1 bloqueia |
| SEC-02 | B3 manipula tudo | C2 sem efeito |
| SEC-04 | B4 `[]` no PATCH | C3/C14 RPC/UI ok |
| SEC-07 | B5 lista todas | C11 consumidor não vê alheias |

---

## B8 — Limpeza

```text
DELETE solicitacoes dos dois emails de teste
→ count = 0
is_admin = false nos perfis teste
```

Contas Auth de teste **mantidas** (úteis para regressões futuras). Senha de teste só no ambiente local — não reutilizar em produção.

---

## O que ficou de fora (consciente)

| Item | Motivo |
|---|---|
| C4 (corrida segundo doador) | Não executado; lógica no SQL é atômica |
| C13 (RN01) | Não retestado nesta sessão; trigger já visto na Parte A |
| INT-01 Google Books | Fora do escopo da Fase 1; tratar depois (API key / resiliência) |
| PERF-01 imagem 1,8 MB | Paralelo; não bloqueia segurança |

---

## Critério de “Fase 1 concluída” — checklist

- [x] Parte A documentada
- [x] Parte B (B1, B3, B4, B5) documentada
- [x] Migrations aplicadas sem erro
- [x] Parte C (C1, C2, C3, C11, C14) aprovada
- [x] B8 limpeza (`0` solicitações de teste)
- [x] Documentação atualizada

**Próximo bloco de produto:** Fase 2 — CHECK em `status`, tipo TypeScript, funções `registrar_compra` / `registrar_envio` / `confirmar_recebimento`.

---

## Lições práticas para a próxima validação

1. Inventariar o banco **antes** de aplicar SQL de correção.
2. Contas de teste + helper no console evitam depender só da UI.
3. Google Books sem chave pode 429 — ter desvio SQL para dados de teste.
4. Placeholder da chave anon no helper é o erro mais comum; colar a chave de `client.ts`.
5. UUIDs no console **sem** `< >`.
6. Painel Supabase mudou: não há “Confirm user”; usar SQL ou Auto Confirm.
