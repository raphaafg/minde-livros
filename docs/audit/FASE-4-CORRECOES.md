# Fase 4 — Correções e entregas (Blocos 0–3)

**Data:** 29/08/2026

---

## Bloco 0 (commit anterior)

- `meio_envio` + `registrar_envio` flexível
- ViaCEP + `perfil_completo()` com endereço validado
- Migration: `20260829170000_fase4_meio_envio_viacep.sql`

---

## Blocos 1–3 (esta entrega)

### Migration

`supabase/migrations/20260829180000_fase4_admin_auditoria.sql`

| Item | Descrição |
|---|---|
| `data_aceite` | Coluna em `solicitacoes` + backfill |
| `cancelamento_motivo` | Obrigatório quando admin cancela |
| `audit_log` | Tabela + RLS (SELECT admin) |
| `bloqueado_em` / `bloqueio_motivo` | RN05 parcial em `profiles` |
| RPCs | `listar_usuarios_admin`, `listar_auditoria_admin`, `bloquear_conta_admin`, `desbloquear_conta_admin` |
| Auditoria | Triggers/RPCs registram eventos nas transições |
| RLS | Admin pode SELECT em todos os perfis (nome/email) |

### Frontend

| Arquivo | Função |
|---|---|
| `src/pages/Admin.tsx` | Abas Solicitações / Usuários / Auditoria; filtros; export CSV |
| `src/components/AdminUsersPanel.tsx` | Listagem + bloqueio/desbloqueio |
| `src/components/AdminAuditPanel.tsx` | Feed de eventos filtrável |
| `src/lib/solicitacao-timeline.ts` | Dias por fase (RF10-A) |
| `src/services/admin.ts` | RPCs admin + export CSV |
| `DonorRequestCard` | Meta admin (participantes, timeline, motivo cancelamento) |

---

## Aplicar no Supabase

1. Migration `20260829180000_fase4_admin_auditoria.sql`
2. (Se ainda não aplicou) `20260829170000_fase4_meio_envio_viacep.sql` + deploy `lookup-cep`

---

## Validação manual sugerida (Parte F — admin)

| # | Teste |
|---|---|
| F9 | Admin vê consumidor + doador em cada card |
| F10 | Dias por fase aparecem nos badges |
| F11 | Filtro por status + busca por título |
| F12 | Cancelamento admin exige motivo (≥10 chars) |
| F13 | Eventos aparecem na aba Auditoria após ações |
| F14 | Bloquear conta impede aceitar/solicitar |
| F15 | Export CSV baixa arquivo com colunas esperadas |

---

## Rastreabilidade

| Requisito | Implementação |
|---|---|
| RF10-A | Timeline + participantes nos cards admin |
| RF10-B | `listar_usuarios_admin` + aba Usuários |
| RF10-C | `audit_log` + aba Auditoria |
| RN05 parcial | `bloquear_conta_admin` + enforcement em RPCs |
