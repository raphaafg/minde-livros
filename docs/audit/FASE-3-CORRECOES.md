# Fase 3 — RN04 + RF10 + Admin

**Data:** 29/08/2026  
**Migration:** `supabase/migrations/20260829163000_fase3_perfil_completo_rn04.sql`  
**Pré-requisito:** Fase 2 aplicada e validada

---

## Escopo entregue

| Item | Descrição |
|---|---|
| RN04 | Perfil completo: `nome_completo` + `telefone` + `endereco` (JSONB) |
| RN04 enforcement | Trigger `BEFORE INSERT` em `solicitacoes` + checagem em `aceitar_solicitacao()` |
| `/perfil` | Formulário com validação Zod + banner de status |
| Bloqueio duro UI | `/solicitar`, `BookRequestModal`, `/doar` (aceitar) |
| RF10 consumidor | `ConsumerDashboard` em `/minhas-solicitacoes` |
| RF10 doador | `DonorDashboard` (existente, revisado) |
| RF10 admin | RPC `obter_estatisticas_admin()` + página `/admin` |
| CONFLITO-03 | CPF/renda/nascimento **fora** do escopo — documentado em `docs/requirements/README.md` |

---

## Definição de perfil completo (RN04)

```text
perfil_completo(user) :=
  nome_completo preenchido
  AND telefone preenchido
  AND endereco.logradouro, .numero, .bairro, .cidade, .estado, .cep (8 dígitos)
```

**Onde bloqueia:**
- Consumidor → `INSERT solicitacoes` (trigger)
- Doador/admin → `aceitar_solicitacao()` (RPC)

**Onde NÃO bloqueia:**
- Login, navegação, listagens, edição de perfil
- Doador visualizar pendentes (aceitar exige perfil)

---

## Estrutura `endereco` (JSONB)

```json
{
  "logradouro": "Rua Exemplo",
  "numero": "123",
  "complemento": "Apto 4",
  "bairro": "Centro",
  "cidade": "São Paulo",
  "estado": "SP",
  "cep": "01310100"
}
```

---

## Arquivos principais

| Camada | Arquivo |
|---|---|
| Migration | `supabase/migrations/20260829163000_fase3_perfil_completo_rn04.sql` |
| Tipos | `src/types/perfil.ts` |
| Schema | `src/lib/perfil-schema.ts` |
| Serviço | `src/services/profiles.ts` |
| Hook | `src/hooks/useProfile.ts` |
| UI perfil | `src/pages/Perfil.tsx` |
| UI admin | `src/pages/Admin.tsx` |
| RF10 consumidor | `src/components/ConsumerDashboard.tsx` |

---

## Aplicar migration

1. Supabase Dashboard → SQL Editor  
2. Colar conteúdo de `20260829163000_fase3_perfil_completo_rn04.sql`  
3. Executar  
4. Validar Parte E ([`NARRATIVA-VALIDACAO-FASE-3-PARTE-E.md`](../testing/NARRATIVA-VALIDACAO-FASE-3-PARTE-E.md))

---

## Fora do escopo

CPF, renda, data de nascimento, Open Library, RN05, CI automatizado.

**Admin avançado (auditoria, usuários, timelines):** Fase 4 — [`PLANEJAMENTO-FASE-4-ADMIN-AUDITORIA.md`](PLANEJAMENTO-FASE-4-ADMIN-AUDITORIA.md)

---

## Validação

Parte E aprovada em 29/08/2026 — [`resultados-parte-e-2026-08-29.md`](../testing/resultados-parte-e-2026-08-29.md)
