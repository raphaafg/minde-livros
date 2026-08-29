# Fase 2 — Fluxo completo de doação

**Data:** 29/08/2026  
**Migration:** `supabase/migrations/20260829150000_fase2_fluxo_solicitacoes.sql`  
**Pré-requisito:** Fase 1 aplicada e validada

---

## Escopo entregue

| Item | Descrição |
|---|---|
| SEC-03 | `CHECK` constraint em `solicitacoes.status` (6 valores) |
| RF04 | Página `/minhas-solicitacoes` |
| RF05 | RPC `confirmar_recebimento` + UI consumidor |
| RF07 | RPC `registrar_compra` + UI doador |
| RF08 | RPC `registrar_envio` + UI doador |
| RF09 | RPC `registrar_avaliacao` + UI ambos os lados |
| RN02 | Conclusão só após confirmação do consumidor |
| RN03 | Rastreio obrigatório na transição `comprada → enviada` |
| RN06 | Esclarecido: cancelamento do consumidor só em `pendente` ou `aceita` (15d) |
| Endereço | RPC `obter_dados_entrega` — visível ao doador após aceite |
| BUG-01 | Contagem de pendentes no dashboard |
| BUG-04 | Erros de query exibidos via toast |
| INT-01 | Edge Function `search-books` (proxy Google Books) |

---

## Máquina de estados

```text
pendente → aceita → comprada → enviada → entregue
    ↓         ↓ (RN06, 15d)
cancelada ←───┘
```

Todas as transições passam por RPC `SECURITY DEFINER`. UPDATE direto em `solicitacoes` continua bloqueado (Fase 1).

---

## Validação de rastreio (RN03)

Decisão técnica baseada no padrão **UPU S10** (Correios):

1. **Formato S10** (`AA123456789BR`): valida estrutura **e dígito verificador** (módulo 11).
2. **Fallback** (Loggi, Jadlog, etc.): 8–32 caracteres alfanuméricos, ao menos 1 dígito.

Implementado em `validar_codigo_rastreio()` (banco) e `src/lib/tracking.ts` (UX pré-submit).

---

## Avaliações (RF09)

- Só após `status = entregue`.
- Cada parte avalia uma vez (nota 1–5).
- **Comentário opcional** nos primeiros 30 dias após `data_entrega`.
- **Comentário obrigatório** após 30 dias da entrega.

---

## Edge Function — Google Books

```bash
# 1. Criar API key em Google Cloud Console
# 2. Configurar secret no Supabase:
supabase secrets set GOOGLE_BOOKS_API_KEY=sua-chave

# 3. Deploy:
supabase functions deploy search-books
```

Sem API key, a função ainda tenta a API pública (pode sofrer rate limit).

---

## Aplicação

1. Executar migration no SQL Editor (ordem após Fase 1).
2. Deploy da Edge Function + secret.
3. Validar com roteiro Parte D em `docs/testing/supabase-validacao.md`.

**Status: validada no Supabase (29/08/2026).** Ver [`resultados-parte-d-2026-08-29.md`](../testing/resultados-parte-d-2026-08-29.md).

---

## Rastreabilidade

| Requisito | Implementação |
|---|---|
| RF04 | `src/pages/MinhasSolicitacoes.tsx` |
| RF05 | `confirmar_recebimento()` + `ConsumerRequestCard` |
| RF07 | `registrar_compra()` + `DonorRequestCard` |
| RF08 | `registrar_envio()` + validação rastreio |
| RF09 | `registrar_avaliacao()` + `RatingForm` |
| SEC-03 | `solicitacoes_status_check` |
| RN03 | `validar_codigo_rastreio()` em `registrar_envio` |

**Adiado:** RN04 (perfil completo) — Fase 3.
