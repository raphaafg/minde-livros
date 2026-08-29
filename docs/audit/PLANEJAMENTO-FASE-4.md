# Planejamento — Fase 4 (Rastreio + endereço + admin)

**Data:** 29/08/2026  
**Status:** Bloco 0 implementado — aplicar migration + deploy `lookup-cep`  
**Pré-requisito:** Fase 3 validada (Parte E)

---

## Decisões confirmadas (29/08/2026)

| Tema | Decisão |
|---|---|
| **Ordem** | Bloco 0 (rastreio + endereço) **antes** da UI admin enriquecida |
| **Rastreio** | Não fixar só Correios — suportar transportadora privada e entrega direta |
| **Endereço** | Integrar API externa para reduzir endereços falsos (CEP + autocomplete) |
| **Admin** | Manter escopo de auditoria da proposta original (Blocos 1–3) |
| **UI geral do site** | Fase 5 (fora desta fase) |

---

## Problema atual — rastreio (RN03 / RF08)

### O que existe (Fase 2)

- Validação **UPU S10** (Correios) com dígito verificador **ou** fallback genérico 8–32 alfanumérico.
- UI diz “Formato Correios (S10)…”.
- Consumidor: link de rastreio **sempre** aponta para `rastreamento.correios.com.br`.

### Por que isso quebra na prática

| Cenário | Problema |
|---|---|
| Loggi, Jadlog, Melhor Envio, etc. | Código pode **parecer** S10 e falhar no dígito verificador |
| Códigos curtos (&lt; 8) | Rejeitados mesmo sendo válidos em algumas transportadoras |
| Entrega presencial / motoboy | **Não há** código — fluxo trava em `registrar_envio` |
| Consumidor clica “rastrear” | Vai para Correios mesmo quando envio foi privado |

### Solução proposta — `meio_envio`

Novo campo em `solicitacoes` (preenchido no `registrar_envio`):

```text
correios          → validação S10 + dígito verificador; link Correios
transportadora    → código flexível 4–64 chars; sem armadilha S10; link genérico ou URL informada
entrega_direta    → sem código; observação obrigatória (ex.: "Entrega combinada via WhatsApp")
```

**RPC `registrar_envio` atualizada:**

```text
registrar_envio(
  p_solicitacao_id uuid,
  p_meio_envio text,
  p_codigo_rastreio text default null,
  p_observacao_envio text default null
)
```

**Regras de validação (banco + `src/lib/tracking.ts`):**

| `meio_envio` | `codigo_rastreio` | `observacao_envio` |
|---|---|---|
| `correios` | Obrigatório, S10 validado | Opcional |
| `transportadora` | Obrigatório, 4–64 `[A-Z0-9-]`, **sem** check digit S10 | Opcional |
| `entrega_direta` | NULL | Obrigatório, min 10 chars |

**UI mínima (Bloco 0 — não polish):**
- Select “Como foi enviado?” no `DonorRequestCard`
- Consumidor: link Correios só se `meio_envio = correios`; caso contrário texto + observação

**Migration:** `20260829170000_fase4_meio_envio_rastreio.sql`

---

## Problema atual — endereço falso (RN04)

### O que existe (Fase 3)

- Formulário manual em `/perfil` — usuário digita tudo.
- Zod + `perfil_completo()` só checam campos preenchidos, **não** se o endereço existe.

### Objetivo

Reduzir endereços inventados **sem** exigir CPF ou comprovante de residência.

---

## Endereço — opções de integração

### OPTION A — ViaCEP / Brasil API (recomendado como base)

| | |
|---|---|
| **Custo** | Grátis |
| **O que faz** | CEP válido → preenche logradouro, bairro, cidade, UF |
| **Limite** | Não prova que o **número** existe; usuário ainda pode mentir no complemento |
| **Implementação** | Edge Function `lookup-cep` (proxy, evita CORS/rate limit no browser) |

### OPTION B — Google Places Autocomplete (recomendado com A)

| | |
|---|---|
| **Custo** | Pago (Google Cloud — Places API) |
| **O que faz** | Autocomplete ao digitar endereço; retorna componentes normalizados + `place_id` |
| **Limite** | Não é 100% prova de entregabilidade sem Address Validation |
| **Implementação** | Edge Function `places-autocomplete` + secret `GOOGLE_MAPS_API_KEY` |
| **Padrão do projeto** | Igual `search-books` — chave só no Supabase, não no frontend |

### OPTION C — Google Address Validation API

| | |
|---|---|
| **Custo** | Mais caro por request |
| **O que faz** | Valida se endereço é entregável (granularidade: premise, range, etc.) |
| **Recomendação** | **Fase 4 opcional / Fase 5** — só se A+B não bastarem |

**Decisão Fase 4:** **A + B** (ViaCEP no CEP + Google Places no logradouro).  
**Não** prometer “impossível endereço falso” — documentar como **mitigação**, não garantia absoluta.

---

## Modelo `endereco` estendido (JSONB)

```json
{
  "logradouro": "Rua Exemplo",
  "numero": "123",
  "complemento": "Apto 4",
  "bairro": "Centro",
  "cidade": "São Paulo",
  "estado": "SP",
  "cep": "01310100",
  "place_id": "ChIJ...",
  "fonte": "google_places",
  "validado_em": "2026-08-29T19:00:00Z"
}
```

**`perfil_completo()` (evolução):**
- Manter campos obrigatórios atuais **e**
- Exigir `endereco.validado_em` **ou** CEP consultado com sucesso (`fonte` in `viacep`, `google_places`)

Enforcement no banco — não só UX.

---

## Admin robusto (Blocos 1–3 — após Bloco 0)

Escopo mantido de [`PLANEJAMENTO-FASE-4-ADMIN-AUDITORIA.md`](PLANEJAMENTO-FASE-4-ADMIN-AUDITORIA.md) (versão admin-only):

- RF10-A: consumidor/doador, dias por fase, timeline
- RF10-B: listagem usuários
- RF10-C: `audit_log`
- Cancelamento admin com motivo

---

## Ordem de entrega

```text
Bloco 0A — Rastreio flexível (PRIORIDADE IMEDIATA)
  ├── migration meio_envio + observacao_envio
  ├── atualizar validar_codigo_rastreio / registrar_envio
  ├── src/lib/tracking.ts + DonorRequestCard + ConsumerRequestCard
  └── testes Parte F (rastreio)

Bloco 0B — Endereço verificado
  ├── Edge Function lookup-cep (ViaCEP)
  ├── Edge Function places-autocomplete (Google — requer API key)
  ├── /perfil: autofill CEP + autocomplete
  ├── perfil_completo() exige endereco validado
  └── testes Parte F (endereço)

Bloco 1 — Admin quick wins (UI funcional mínima)
Bloco 2 — audit_log + RPCs
Bloco 3 — usuários + RN05 parcial

Fase 5 — UI/UX site inteiro (fora da Fase 4)
```

---

## Secrets / env

```text
# .env.example + Supabase secrets
GOOGLE_MAPS_API_KEY=...     # Places Autocomplete (Edge Function)
# ViaCEP: sem chave
```

Habilitar no Google Cloud: **Places API** (New), restringir por IP/referrer da Edge Function.

---

## Testes Parte F (preview)

| Teste | O que valida |
|---|---|
| F1 | `transportadora` aceita código que falharia S10 |
| F2 | `entrega_direta` sem código + observação OK |
| F3 | `correios` ainda valida S10 |
| F4 | Consumidor não vê link Correios para envio privado |
| F5 | CEP inválido rejeitado / não completa perfil |
| F6 | CEP válido preenche campos |
| F7 | Google Places grava `place_id` + `validado_em` |
| F8 | Perfil incompleto sem validação de endereço bloqueia RN04 |
| F9–F12 | Admin auditoria (herdados do plano admin) |

---

## Fora do escopo (Fase 4)

- Redesign visual do site (Fase 5)
- Open Library
- RN05 bloqueio automático de contas
- Comprovante de residência / CPF
- Rastreamento em tempo real integrado à API das transportadoras

---

## Critério “Fase 4 concluída”

- [ ] `meio_envio` + `registrar_envio` flexível
- [ ] Endereço com ViaCEP + Places + enforcement RN04
- [ ] Admin auditoria (Blocos 1–2 mínimo)
- [ ] Parte F validada

---

## Próximo passo

Implementar **Bloco 0A** (migration rastreio + frontend mínimo).

**Aprovação necessária:** você tem ou pode criar `GOOGLE_MAPS_API_KEY` no Google Cloud? (ViaCEP funciona sem; Places precisa.)
