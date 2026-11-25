# Resultados — Parte F (Fase 4)

**Data:** 29/08/2026  
**Validador:** Raphael  
**Ambiente:** `npm run dev` → `localhost:8080`  
**Migrations:** `20260829170000_fase4_meio_envio_viacep.sql`, `20260829180000_fase4_admin_auditoria.sql`  
**Edge Function:** `lookup-cep` deployada

---

## Contas utilizadas

| Papel | Email |
|---|---|
| Consumidor | `teste.consumidor+minde@gmail.com` |
| Doador | `teste.doador+minde@gmail.com` |
| Admin | `teste.admin+minde@gmail.com` |

---

## Resultados

| Teste | Descrição | Resultado |
|---|---|---|
| F1 | Transportadora aceita código não-S10 | OK |
| F2 | Entrega direta sem código + observação | OK |
| F3 | Correios valida S10 | OK |
| F4 | Link Correios só quando `meio_envio=correios` | OK |
| F5 | CEP inválido rejeitado | OK |
| F6 | CEP válido preenche campos | OK |
| F7 | Google Places | N/A (ViaCEP only) |
| F8 | Perfil sem validação ViaCEP bloqueia RN04 | OK |
| F9 | Admin vê consumidor + doador | OK |
| F10 | Dias por fase (timeline) | OK |
| F11 | Filtros status + busca título | OK |
| F12 | Cancelamento admin exige motivo | OK |
| F13 | Eventos na aba Auditoria | OK |
| F14 | Bloqueio impede ações críticas | OK |
| F15 | Export CSV | OK |

---

## Observações

- Endereço validado exclusivamente via ViaCEP (`fonte=viacep`, `validado_em`); Google Places fora de escopo.
- Commits Fase 4: `44d6440` (Bloco 0), `ec63e0a` (Blocos 1–3 admin/auditoria).
- Parte F **aprovada** conforme esperado.

---

## Evolução futura

UI/UX e acessibilidade do site → [`PLANEJAMENTO-FASE-5-UI-UX.md`](../audit/PLANEJAMENTO-FASE-5-UI-UX.md)
