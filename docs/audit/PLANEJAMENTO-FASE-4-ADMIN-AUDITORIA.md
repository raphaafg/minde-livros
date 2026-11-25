# Planejamento — Fase 4 (Admin robusto + auditoria)

> **Documento consolidado:** ver [`PLANEJAMENTO-FASE-4.md`](PLANEJAMENTO-FASE-4.md) — inclui rastreio flexível, endereço verificado e admin.

**Data:** 29/08/2026  
**Status:** Subsumido em PLANEJAMENTO-FASE-4.md  
**Pré-requisito:** Fase 3 validada (Parte E E1–E7)

---

## Contexto

A Fase 3 entrega `/admin` com visão global, métricas RF10 e cancelamento administrativo.  
Isso cobre **supervisão básica**, mas não uma **auditoria operacional completa**.

Decisão (29/08/2026): evoluir o admin em fase dedicada, sem expandir escopo da Fase 3.

---

## Lacunas do admin atual (Fase 3)

| Capacidade | Fase 3 | Fase 4 (proposta) |
|---|---|---|
| Listar todas solicitações | Sim | Sim + filtros avançados |
| Métricas agregadas (RF10) | Sim | Sim + tendências / período |
| Cancelar solicitação | Sim | Sim + motivo obrigatório |
| Ver consumidor do pedido | Parcial (só após aceite via doador) | Sim — identidade + histórico |
| Ver doador que aceitou | Parcial | Sim — identidade + histórico |
| Tempo em cada status | Não | Sim — dias pendentes, aceitos, etc. |
| Linha do tempo / trilha de auditoria | Não | Sim |
| Listar / auditar usuários | Não | Sim (com LGPD) |
| Exportar relatório | Não | Opcional (CSV) |

---

## Objetivos da Fase 4

1. **Auditoria de solicitações** — quem pediu, quem doou, quando mudou de status, há quanto tempo parado.
2. **Auditoria de usuários** — perfis, tipo, admin, bloqueios (RN05 futuro), sem expor dados desnecessários.
3. **Métricas temporais** — SLA visual: dias em `pendente`, `aceita`, `comprada`, `enviada` até `entregue`.
4. **Rastreabilidade administrativa** — toda ação admin registrada (cancelar, promover, bloquear).

Alinhado com RN05 (confiança/abuse) e princípio de auditabilidade (master rule §31).

---

## RF propostos (NEW / PROPOSED)

### RF10-A — Painel admin enriquecido

- Detalhe da solicitação com:
  - consumidor (nome, email, link perfil resumido)
  - doador (se houver)
  - datas: `created_at`, `data_compra`, `data_envio`, `data_entrega`
  - **dias por fase** (calculados)
  - código de rastreio, avaliações

### RF10-B — Listagem de usuários (admin)

- Tabela paginada: email, nome, tipo, `is_admin`, perfil completo, data cadastro
- Ações futuras: promover/revogar admin, bloquear conta (RN05)
- **Sem** expor senha, tokens ou dados sensíveis desnecessários

### RF10-C — Trilha de auditoria (eventos)

Eventos mínimos a registrar:

```text
solicitacao_criada
solicitacao_aceita
compra_registrada
envio_registrado
recebimento_confirmado
avaliacao_registrada
solicitacao_cancelada
acao_administrativa
conta_bloqueada / conta_desbloqueada   (RN05)
```

Cada evento: `id`, `tipo`, `ator_id`, `alvo_tipo`, `alvo_id`, `payload` (jsonb), `created_at`.

---

## Modelo de dados proposto

### Opção A — Tabela `audit_log` (recomendada)

```sql
create table public.audit_log (
  id uuid primary key default gen_random_uuid(),
  evento text not null,
  ator_id uuid references auth.users(id),
  alvo_tipo text not null,  -- 'solicitacao' | 'profile' | ...
  alvo_id uuid not null,
  payload jsonb,
  created_at timestamptz not null default now()
);
```

- RLS: apenas `is_admin` pode SELECT
- INSERT via triggers ou RPCs existentes (não confiar no frontend)

### Opção B — Campos derivados só em UI

Calcular dias a partir de `created_at`, `data_compra`, etc. sem nova tabela.  
**Limitação:** não registra *quem* cancelou nem histórico de reatribuições.

**Recomendação:** Opção A para auditoria real; Opção B como quick win parcial.

---

## Métricas temporais (exemplos)

Para cada solicitação ativa ou histórica:

| Métrica | Cálculo |
|---|---|
| Dias pendente | `aceita_em - created_at` ou `now() - created_at` se ainda pendente |
| Dias até aceite | idem |
| Dias aceita → comprada | `data_compra - aceita_em` |
| Dias comprada → enviada | `data_envio - data_compra` |
| Dias enviada → entregue | `data_entrega - data_envio` |
| Ciclo total | `data_entrega - created_at` |

> **Nota:** hoje não existe `aceita_em` explícito; inferir de `updated_at` na transição ou adicionar coluna `data_aceite` na Fase 4 (migration).

---

## UI proposta (`/admin`)

```text
/admin
├── Dashboard (RF10 atual + gráficos temporais)
├── Solicitações
│   ├── Filtros: status, período, consumidor, doador
│   ├── Colunas: livro, consumidor, doador, status, dias no status
│   └── Detalhe → timeline + audit_log
├── Usuários (RF10-B)
│   └── Detalhe → perfil resumido + solicitações do usuário
└── Auditoria (RF10-C)
    └── Feed filtrável de eventos
```

---

## Segurança e LGPD

- Admin **não** deve ver endereço/telefone do consumidor em listagem global — só no detalhe da solicitação **em andamento** (mesma regra do doador).
- Ações admin via RPC `SECURITY DEFINER`; UI não é controle de segurança.
- Promover admin / bloquear conta: exige confirmação + registro em `audit_log`.
- Retenção de logs: definir política (ex.: 12 meses) — decisão de produto.

---

## Blocos de entrega sugeridos

### Bloco 1 — Quick wins (sem migration pesada)

1. Colunas calculadas na UI admin (dias por fase)
2. Exibir consumidor/doador (nome + email) nos cards admin
3. Filtros por status e busca por título

### Bloco 2 — Schema auditoria

1. Migration: `audit_log` + triggers em RPCs existentes
2. RPC `listar_auditoria_admin(filtros)`
3. Aba Auditoria em `/admin`

### Bloco 3 — Usuários + RN05

1. RPC listagem usuários (paginada)
2. Bloqueio de conta (campo `bloqueado_em` / `motivo`)
3. Enforcement em login e RPCs críticos

### Bloco 4 — Relatórios

1. Export CSV (solicitações / eventos)
2. Métricas por período (semana/mês)

---

## Fora do escopo (Fase 4 inicial)

- Event sourcing completo
- Dashboards externos (Grafana, etc.)
- Notificações por e-mail automáticas
- Edição retroativa de status

---

## Critério “Fase 4 concluída” (rascunho)

- [ ] Admin vê consumidor e doador em cada solicitação
- [ ] Dias por fase visíveis (pendente, aceita, …)
- [ ] `audit_log` populado nas transições principais
- [ ] Aba/listagem de auditoria funcional
- [ ] Listagem de usuários (somente admin)
- [ ] Cancelamento admin registra motivo + evento
- [ ] Validação documentada (Parte F)

---

## Rastreabilidade

| Requisito | Fase 3 | Fase 4 |
|---|---|---|
| RF10 métricas globais | Entregue | Estendido |
| RN05 confiança/abuse | Fora | Parcial (bloqueio) |
| Auditabilidade §31 | Parcial | Objetivo principal |

---

## Próximo passo

Quando aprovar Fase 4 → começar pelo **Bloco 1** (quick wins, baixo risco) enquanto desenha migration de `audit_log`.
