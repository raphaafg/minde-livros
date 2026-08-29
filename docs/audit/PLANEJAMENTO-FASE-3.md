# Planejamento — Fase 3 (RN04 + RF10 + Admin)

**Data:** 29/08/2026  
**Status:** Concluída — Parte E validada (29/08/2026)  
**Pré-requisito:** Fase 2 validada ([`resultados-parte-d-2026-08-29.md`](../testing/resultados-parte-d-2026-08-29.md))

---

## Decisões confirmadas (29/08/2026)

| Tema | Decisão |
|---|---|
| **RN04 — campos** | Mínimo operacional: `nome_completo` + `telefone` + `endereco` (logradouro, número, bairro, cidade, estado, CEP). **Sem** CPF, renda, data de nascimento. |
| **RN04 — bloqueio** | **Duro:** UI + banco — consumidor não cria solicitação; doador não aceita doação sem perfil completo. |
| **Escopo Fase 3** | RN04 + RF10 + **área admin completa** |
| **RF10 — público** | Admin (global) + doador (dashboard melhorado) + consumidor (resumo em Minhas Solicitações) |

### CONFLITO-03 — resolvido (decisão de produto)

```text
Requisito DRS: CPF, renda, data de nascimento no cadastro consumidor.
Decisão Fase 3: NÃO coletar — minimização LGPD; sem finalidade operacional
               (não há análise de crédito nem nota fiscal).
Perfil completo = entrega física: nome + telefone + endereço.
Documentar divergência no README de requisitos (§44 — decisão explícita).
Aprovação: SIM (Raphael, 29/08/2026)
```

---

## O que já existe vs o que falta

| Item | Estado atual | Fase 3 |
|---|---|---|
| Colunas `telefone`, `endereco` | Existem, nullable | Formulário + validação |
| Tela `/perfil` | **Não existe** | Criar |
| RN04 enforcement | **Não existe** | Trigger + RPC |
| `obter_dados_entrega` | OK | Passa a retornar endereço real |
| Admin vê todas solicitações | Policy SELECT existe | UI `/admin` dedicada |
| Admin cancela | RPC ok, botão parcial | Consolidar na área admin |
| RF10 doador | `DonorDashboard` (4 cards) | Melhorar + corrigir edge cases |
| RF10 consumidor | **Não existe** | Cards em `/minhas-solicitacoes` |
| RF10 admin | **Não existe** | Painel global |
| Link perfil no Header | **Não existe** | Adicionar |

---

## Estrutura de `endereco` (JSONB)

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

- `complemento` — opcional  
- Demais campos — obrigatórios para perfil completo  
- CEP — 8 dígitos, validação básica no front + banco

---

## Máquina de regras — RN04

```text
perfil_completo(user) :=
  nome_completo preenchido
  AND telefone preenchido
  AND endereco.logradouro, .numero, .bairro, .cidade, .estado, .cep preenchidos

Consumidor → INSERT solicitacoes     → exige perfil_completo(consumidor)
Doador     → aceitar_solicitacao()   → exige perfil_completo(doador)
```

**Onde NÃO bloquear na Fase 3:**
- Login, navegação, edição de perfil, visualização de listas
- Doador ver pendentes (pode ver; aceitar exige perfil)

---

## Blocos de entrega (ordem)

### Bloco 1 — Banco (migration `fase3_perfil_completo_rn04.sql`)

1. Função `public.perfil_completo(p_user_id uuid) returns boolean`
2. Trigger `BEFORE INSERT ON solicitacoes` — rejeita se consumidor incompleto
3. Atualizar `aceitar_solicitacao()` — checar `perfil_completo(doador)` antes do aceite
4. Comentários + rastreabilidade RN04

### Bloco 2 — Tipos e serviços

- `src/types/perfil.ts` — `Endereco`, helpers
- `src/services/profiles.ts` — get/update perfil, `isPerfilCompleto()`
- Zod schema espelhando regras do banco

### Bloco 3 — UI `/perfil`

- Rota `src/pages/Perfil.tsx`
- Formulário: telefone + endereço
- Banner quando incompleto
- Link no `Header`

### Bloco 4 — Bloqueio duro na UI

- `/solicitar` — incompleto → redirect `/perfil`
- `/doar` — aceitar bloqueado até completar perfil
- `BookRequestModal` — segunda camada

### Bloco 5 — Área admin `/admin`

- Rota protegida: `is_admin === true`
- Lista todas solicitações + filtros
- Métricas globais RF10
- Cancelar via RPC existente

### Bloco 6 — RF10 por papel

| Papel | Onde | Métricas |
|---|---|---|
| Consumidor | `/minhas-solicitacoes` | total, pendentes, em andamento, entregues |
| Doador | `DonorDashboard` | revisar 4 cards |
| Admin | `/admin` | painel global |

### Bloco 7 — Documentação e validação Parte E

- `FASE-3-CORRECOES.md`
- `NARRATIVA-VALIDACAO-FASE-3-PARTE-E.md`
- `sql-kit-parte-e.sql`

---

## Parte E — preview dos testes

| Teste | O que valida |
|---|---|
| E1 | Consumidor incompleto → INSERT falha |
| E2 | Doador incompleto → aceitar falha |
| E3 | Perfil completo → fluxo ok |
| E4 | Endereço real visível ao doador |
| E5 | Admin vê todas solicitações |
| E6 | RF10 contagens corretas |
| E7 | Consumidor vê resumo |

---

## Fora do escopo (Fase 3)

CPF/renda/data nascimento, Open Library, excluir perfil, editar solicitação, RN05, CI automatizado.

---

## Critério “Fase 3 concluída”

- [x] `perfil_completo()` + enforcement RN04
- [x] `/perfil` funcional
- [x] Bloqueio duro solicitar/aceitar
- [x] `/admin` + RF10 três papéis
- [x] Parte E validada (E1–E7) — [`resultados-parte-e-2026-08-29.md`](../testing/resultados-parte-e-2026-08-29.md)

---

## Próximo passo

**Fase 4 — Admin robusto + auditoria:** [`PLANEJAMENTO-FASE-4-ADMIN-AUDITORIA.md`](PLANEJAMENTO-FASE-4-ADMIN-AUDITORIA.md)
