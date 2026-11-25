# Parte F — Validação Fase 4 (Rastreio + ViaCEP + Admin)

**Documento autossuficiente** — roteiro de testes manuais Fase 4.

| Referência | Uso |
|---|---|
| **Este arquivo** | Roteiro Parte F |
| [`../audit/FASE-4-CORRECOES.md`](../audit/FASE-4-CORRECOES.md) | O que foi implementado |
| [`../audit/PLANEJAMENTO-FASE-4.md`](../audit/PLANEJAMENTO-FASE-4.md) | Decisões e escopo |

---

## Pré-requisitos

- [ ] Migration `20260829170000_fase4_meio_envio_viacep.sql` aplicada
- [ ] Migration `20260829180000_fase4_admin_auditoria.sql` aplicada
- [ ] Edge Function `lookup-cep` deployada (`npx supabase functions deploy lookup-cep`)
- [ ] Fases 1–3 validadas (Partes C, D, E)
- [ ] App local: `npm run dev` → `http://localhost:8080`

Conferir funções:

```sql
select proname from pg_proc
where proname in (
  'registrar_envio', 'perfil_completo', 'listar_auditoria_admin',
  'listar_usuarios_admin', 'bloquear_conta_admin'
)
order by 1;
```

### Contas de teste

| Papel | Email | Senha |
|---|---|---|
| Consumidor | `teste.consumidor+minde@gmail.com` | `Teste123` |
| Doador | `teste.doador+minde@gmail.com` | `Teste123` |
| Admin | `teste.admin+minde@gmail.com` | `Adm!n1` |

> Perfis existentes podem precisar revalidar CEP em `/perfil` após migration Fase 4.

---

## Caminhos

| Página | URL |
|---|---|
| Perfil | `/perfil` |
| Solicitar | `/solicitar` |
| Doar | `/doar` |
| Minhas solicitações | `/minhas-solicitacoes` |
| Admin | `/admin` |

---

## Bloco 0A — Rastreio flexível

### F1 — Transportadora aceita código não-S10

1. Login doador; aceite solicitação em `comprada`
2. Selecione **Transportadora privada**
3. Informe código curto/alphanumérico que **falharia** validação S10 (ex.: `ABC12`)
4. **Esperado:** envio registrado com sucesso; status `enviada`

**Resultado:** [ ] OK / [ ] Falhou — notas: ___

---

### F2 — Entrega direta sem código

1. Doador em solicitação `comprada`
2. Selecione **Entrega direta / combinada**
3. Preencha observação ≥ 10 caracteres; deixe código vazio
4. **Esperado:** envio registrado; `codigo_rastreio` null

**Resultado:** [ ] OK / [ ] Falhou — notas: ___

---

### F3 — Correios ainda valida S10

1. Doador em solicitação `comprada`
2. Selecione **Correios**
3. Informe código S10 inválido (dígito verificador errado)
4. **Esperado:** erro de validação
5. Informe código S10 válido → sucesso

**Resultado:** [ ] OK / [ ] Falhou — notas: ___

---

### F4 — Consumidor não vê link Correios indevido

1. Consumidor com solicitação enviada via `transportadora` ou `entrega_direta`
2. Abra card em `/minhas-solicitacoes`
3. **Esperado:** sem link `rastreamento.correios.com.br`; exibe código/observação conforme meio
4. Repita com envio `correios` → link Correios presente

**Resultado:** [ ] OK / [ ] Falhou — notas: ___

---

## Bloco 0B — Endereço ViaCEP (RN04)

### F5 — CEP inválido rejeitado

1. Login consumidor → `/perfil`
2. Informe CEP inexistente ou malformado e clique **Buscar CEP**
3. **Esperado:** mensagem de erro; perfil não considerado completo

**Resultado:** [ ] OK / [ ] Falhou — notas: ___

---

### F6 — CEP válido preenche campos

1. Informe CEP válido (ex.: `01310-100`) e busque
2. **Esperado:** logradouro, bairro, cidade, UF preenchidos; `fonte=viacep` + `validado_em` ao salvar

**Resultado:** [ ] OK / [ ] Falhou — notas: ___

---

### F7 — Google Places

**N/A** — decisão de produto: Fase 4 usa **somente ViaCEP**. Teste não aplicável.

---

### F8 — Perfil sem endereço validado bloqueia RN04

1. Consumidor com endereço manual (sem buscar CEP) ou campos incompletos
2. Tente solicitar livro em `/solicitar`
3. **Esperado:** bloqueio UI + trigger banco rejeita INSERT

**Resultado:** [ ] OK / [ ] Falhou — notas: ___

---

## Blocos 1–3 — Admin enriquecido

### F9 — Participantes visíveis no admin

1. Login admin → `/admin` → aba Solicitações
2. **Esperado:** cada card exibe nome + e-mail do consumidor e do doador (se houver)

**Resultado:** [ ] OK / [ ] Falhou — notas: ___

---

### F10 — Dias por fase (timeline)

1. Solicitação com histórico (aceita, comprada, etc.)
2. **Esperado:** badges com dias por fase (Pendente, Aceita, …) e fase atual destacada

**Resultado:** [ ] OK / [ ] Falhou — notas: ___

---

### F11 — Filtros e busca

1. Filtre por status (ex.: `pendente`)
2. Busque por trecho do título do livro
3. **Esperado:** lista filtra corretamente; contadores atualizam

**Resultado:** [ ] OK / [ ] Falhou — notas: ___

---

### F12 — Cancelamento admin exige motivo

1. Admin cancela solicitação em andamento
2. Tente confirmar sem motivo ou com &lt; 10 caracteres
3. **Esperado:** bloqueio UI; RPC exige motivo ≥ 10 chars
4. Cancelamento com motivo válido → sucesso; motivo visível no card

**Resultado:** [ ] OK / [ ] Falhou — notas: ___

---

### F13 — Trilha de auditoria

1. Execute ações: aceitar, registrar compra, envio, cancelamento admin
2. Aba **Auditoria** em `/admin`
3. **Esperado:** eventos correspondentes com ator, alvo e payload

**Resultado:** [ ] OK / [ ] Falhou — notas: ___

---

### F14 — Bloqueio de conta (RN05 parcial)

1. Admin → aba Usuários → bloqueie conta de teste (motivo ≥ 10 chars)
2. Login com conta bloqueada → tente solicitar ou aceitar doação
3. **Esperado:** operação rejeitada com mensagem de conta bloqueada
4. Admin desbloqueia → fluxo normal restaurado

**Resultado:** [ ] OK / [ ] Falhou — notas: ___

---

### F15 — Export CSV

1. Admin → aba Solicitações → **Exportar CSV**
2. **Esperado:** download de arquivo com colunas id, livro, status, participantes, datas

**Resultado:** [ ] OK / [ ] Falhou — notas: ___

---

## Checklist final Fase 4

- [ ] F1–F4 rastreio flexível
- [ ] F5–F6, F8 ViaCEP + RN04
- [ ] F9–F15 admin + auditoria + bloqueio
- [ ] `npm run lint` e `npm run build` OK no commit da fase

**Parte F aprovada:** [ ] Sim / [ ] Não — data: ___

---

## Próximo passo

Fase 5 — UI/UX & acessibilidade → [`PLANEJAMENTO-FASE-5-UI-UX.md`](../audit/PLANEJAMENTO-FASE-5-UI-UX.md)
