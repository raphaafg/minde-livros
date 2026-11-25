# Papel de conta — consumidor ≠ doador

**Data:** 29/08/2026
**Motivo:** interrupção da Fase 5 (UI/UX). Doadores conseguiam criar solicitações; a UI do inverso também vazava.

A regra de produto não muda: **uma conta, um papel.** `is_admin` continua sendo privilégio de supervisão, não um segundo `tipo_usuario`.

---

## O que estava errado

A policy de `INSERT` em `solicitacoes` exigia só `auth.uid() = consumidor_id`. Qualquer autenticado que enviasse o próprio UUID passava — inclusive doador, via `/solicitar` ou direto na API.

O aceite (`aceitar_solicitacao`) já exigia `is_doador()`. Consumidor com o link de `/doar` via a página, mas o banco recusava o aceite. O vazamento era de oferta (Home, rodapé, URL), não de mutação.

`tipo_usuario` também podia ser alterado por `PATCH` no próprio perfil. Sem congelar o campo, o INSERT novo seria contornável (doador → consumidor).

---

## O que mudou

### Banco — `20260829210000_fase5_papel_consumidor_doador.sql`

- `is_consumidor(uuid)`, simétrico a `is_doador`.
- `WITH CHECK` do INSERT: identidade **e** papel.
- Trigger `BEFORE INSERT` com mensagem `Apenas consumidores podem solicitar livros` (RLS sozinha devolve política genérica).
- `tipo_usuario` congelado após o cadastro para quem está autenticado. `service_role` / SQL Editor (`auth.uid()` nulo) ainda podem corrigir.

Admin **não** atravessa o INSERT. Supervisão é `/admin`.

### Interface

- `/solicitar` recusa doador sem formulário.
- `/doar` deixa de empurrar consumidor para “criar conta de doador”.
- `/minhas-solicitacoes` deixa de tratar admin como consumidor.
- Home e rodapé passam a usar a mesma regra de papel do Header (`src/lib/nav.ts`).

---

## Aplicação

A migration **não é aplicada automaticamente**. Rodar:

```bash
npx supabase db push
```

Enquanto não aplicar, a UI já esconde a ação cruzada, mas o INSERT direto na API ainda passa. O banco é a fronteira.

---

## Como validar

1. Logado como **doador**, abrir `/solicitar` (URL direta): mensagem de papel, sem busca.
2. Mesmo doador, `INSERT` em `solicitacoes` via cliente: recusado.
3. Logado como **consumidor**, abrir `/doar`: recusa com atalho para solicitar, sem “criar conta”.
4. Consumidor, `aceitar_solicitacao`: continua recusado (já era).
5. Visitante: Home e rodapé ainda mostram as duas portas.
6. `PATCH` em `tipo_usuario` no próprio perfil: recusado.
