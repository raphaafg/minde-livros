# Parte E — Validação Fase 3 (RN04 + RF10 + Admin)

**Documento autossuficiente** — roteiro de testes manuais Fase 3.

| Referência | Uso |
|---|---|
| **Este arquivo** | Roteiro Parte E |
| [`../audit/FASE-3-CORRECOES.md`](../audit/FASE-3-CORRECOES.md) | O que foi implementado |
| SQL Kit | [`sql-kit-parte-e.sql`](sql-kit-parte-e.sql) |

---

## Pré-requisitos

- [ ] Migration `20260829163000_fase3_perfil_completo_rn04.sql` aplicada no Supabase
  - Conferir: `select exists (select 1 from pg_proc where proname = 'perfil_completo')`
  - **Sem ela:** RN04, `/admin` (RF10) e `perfil_completo()` não funcionam
- [ ] Fase 2 validada
- [ ] App local: `npm run dev` → `http://localhost:8080`

### Contas de teste

| Papel | Email | Senha |
|---|---|---|
| Consumidor | `teste.consumidor+minde@gmail.com` | `Teste123` |
| Doador | `teste.doador+minde@gmail.com` | `Teste123` |
| Admin | `teste.admin+minde@gmail.com` | `Adm!n1` |

> Criar admin: bloco no topo de [`sql-kit-parte-e.sql`](sql-kit-parte-e.sql) (SQL Editor).

---

## Caminhos

| Página | URL |
|---|---|
| Perfil | `/perfil` |
| Solicitar | `/solicitar` |
| Doar | `/doar` |
| Minhas solicitações | `/minhas-solicitacoes` |
| Admin | `/admin` (requer `is_admin`) |

---

## E1 — Consumidor incompleto não cria solicitação

1. Login como consumidor
2. Em `/perfil`, limpe telefone ou endereço e salve
3. Vá em `/solicitar`
4. **Esperado:** banner RN04; busca desabilitada; ao tentar solicitar → redirect `/perfil`
5. (Opcional SQL) INSERT direto falha com mensagem de perfil incompleto

**Resultado:** [ ] OK / [ ] Falhou — notas: ___

---

## E2 — Doador incompleto não aceita

1. Login como doador
2. Limpe endereço em `/perfil`
3. Vá em `/doar` → aba Disponíveis
4. **Esperado:** banner RN04; botão "Aceitar Doação" desabilitado
5. Tentar aceitar via RPC (se possível) → erro perfil incompleto

**Resultado:** [ ] OK / [ ] Falhou — notas: ___

---

## E3 — Perfil completo → fluxo normal

1. Preencha perfil completo (consumidor e doador)
2. Consumidor solicita livro em `/solicitar`
3. Doador aceita em `/doar`
4. **Esperado:** fluxo Fase 2 continua funcionando

**Resultado:** [ ] OK / [ ] Falhou — notas: ___

---

## E4 — Endereço real visível ao doador

1. Após aceite, doador vê "Dados para entrega"
2. **Esperado:** nome, telefone, endereço formatado do consumidor

**Resultado:** [ ] OK / [ ] Falhou — notas: ___

---

## E5 — Admin vê todas solicitações

1. Login com conta admin
2. Acesse `/admin`
3. **Esperado:** lista global; abas Todas/Ativas; cancelamento admin em andamento

**Resultado:** [ ] OK / [ ] Falhou — notas: ___

---

## E6 — RF10 métricas admin

1. Em `/admin`, verifique cards: total solicitações, consumidores, doadores, entregues no mês
2. Verifique chips por status
3. Compare com [`sql-kit-parte-e.sql`](sql-kit-parte-e.sql)

**Resultado:** [ ] OK / [ ] Falhou — notas: ___

---

## E7 — RF10 consumidor (resumo)

1. Login consumidor com solicitações
2. `/minhas-solicitacoes` → cards Total, Pendentes, Em andamento, Entregues
3. **Esperado:** contagens batem com lista abaixo

**Resultado:** [ ] OK / [ ] Falhou — notas: ___

---

## Checklist final Fase 3

- [x] E1–E7 validados — [`resultados-parte-e-2026-08-29.md`](resultados-parte-e-2026-08-29.md)
- [ ] `npm run lint` OK
- [ ] `npm run build` OK
- [ ] Commit + push (se aplicável)

## Evolução admin (Fase 4)

Auditoria completa, usuários, dias por status → [`../audit/PLANEJAMENTO-FASE-4-ADMIN-AUDITORIA.md`](../audit/PLANEJAMENTO-FASE-4-ADMIN-AUDITORIA.md)
