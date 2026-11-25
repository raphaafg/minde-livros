# Resultados — Parte D (validação Fase 2)

**Data:** 29/08/2026  
**Projeto:** `idzgjclqlrcascegdxyl`  
**Executor:** Raphael  
**Migration:** `20260829150000_fase2_fluxo_solicitacoes.sql` (aplicada)  
**Edge Function:** `search-books` (deployada + secret `GOOGLE_BOOKS_API_KEY`)

Narrativa completa: [`NARRATIVA-VALIDACAO-FASE-2-PARTE-D.md`](NARRATIVA-VALIDACAO-FASE-2-PARTE-D.md).

---

## Resultados

### Núcleo obrigatório

| Teste | Resultado | Esperado | Status |
|---|---|---|---|
| **D12** UI ponta a ponta | Mogli: aceitar → comprar → enviar → confirmar → avaliar (ambos) | Fluxo completo | **OK** |
| **D13** busca Google Books | Lista de livros em `npm run dev` (`mogli`) | Resultados | **OK** |
| **D2** `registrar_compra` | `HTTP 200`, `status: comprada`, `data_compra` preenchida | Sucesso | **OK** |
| **D11** RN06 pós-compra | `HTTP 403`, `42501` — "Você não tem permissão para cancelar esta solicitação" | Bloquear | **OK** |
| **B8** limpeza | `count = 0` solicitações de teste | Zero linhas | **OK** |

### Detalhe D12 (fluxo Mogli)

```text
Livro:     MOGLI O MENINO LOBO
Rastreio:  AA123456785BR
Status:    pendente → aceita → comprada → enviada → entregue
Avaliacao consumidor: 5/5 — "Chegou bem novinho, meu filho amou!"
Avaliacao doador:     5/5 — "Gentil demais, espero que ele aprenda muito..."
Endereco:              "Endereco nao cadastrado" (RPC ok; perfil sem endereco)
```

### Detalhe D2 + D11 (console)

Pedido genérico: `cbf5d2e6-b7f5-4d47-a89c-efeb2afb57f7`

| Passo | Ator | RPC | Resultado |
|---|---|---|---|
| Aceitar | Doador | `aceitar_solicitacao` | `HTTP 200`, `status: aceita` |
| Comprar | Doador | `registrar_compra` | `HTTP 200`, `status: comprada` |
| Cancelar | Consumidor | `cancelar_solicitacao` | `HTTP 403`, `42501` |

### D13 — nota operacional

- O ambiente de **preview** falhou (código desatualizado, fetch direto → 429).
- **`npm run dev` local** funcionou com Edge Function.

### Inventário pré-teste (SQL)

8 funções Fase 2 presentes: `registrar_compra`, `registrar_envio`, `confirmar_recebimento`, `registrar_avaliacao`, `obter_dados_entrega`, `validar_codigo_rastreio`, `aceitar_solicitacao`, `cancelar_solicitacao`.

---

## Cobertos implicitamente por D12

| Teste | Cobertura |
|---|---|
| D5 | `registrar_envio` + rastreio S10 válido |
| D6 | `confirmar_recebimento` |
| D8 | `obter_dados_entrega` (bloco visível ao doador) |
| RF09 | `registrar_avaliacao` (ambos os lados) |

---

## Não executados (consciente)

| Teste | Motivo |
|---|---|
| D1 | CHECK status — opcional; migration aplicada |
| D3, D4 | Rastreio inválido — validação coberta indiretamente pelo código |
| D7 | Doador confirmar recebimento — opcional |
| D9 | Terceiro ver endereço — opcional |
| D10 | Avaliação duplicada — opcional |

---

## B8 — estado final

Contas Auth de teste **mantidas**. Solicitações de teste **removidas** (`0` linhas).

---

## Critério "Fase 2 validada"

- [x] D12 — UI ponta a ponta OK
- [x] D13 — Busca OK em `npm run dev`
- [x] D2 — `registrar_compra` OK
- [x] D11 — RN06 em `comprada` bloqueada
- [x] B8 — limpeza (`0` solicitações de teste)

**Fase 2 encerrada (29/08/2026).**

**Próximo bloco sugerido:** Fase 3 — RN04 (perfil completo), RF10 (relatórios), commit/push do frontend.
