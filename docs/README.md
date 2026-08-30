# Documentação — MINDÊ LIVROS

Índice da documentação técnica e de engenharia do projeto. Materiais acadêmicos originais (PDFs, diagramas de referência) ficam em [`ref/`](../ref/).

## Estrutura

| Pasta | Conteúdo |
|---|---|
| [`engineering/`](engineering/) | Regras de engenharia, padrões e diretrizes para desenvolvimento |
| [`audit/`](audit/) | Relatórios de auditoria técnica e análises de qualidade |
| [`requirements/`](requirements/) | Índice e rastreabilidade em relação ao DRS |
| [`testing/`](testing/) | Roteiros de validação, resultados e narrativas Fase 1 e Fase 2 |

## Documentos principais

### Engenharia e auditoria

- **[Regra Mestra de Engenharia](engineering/master-engineering-rule.md)** — papel do agente/desenvolvedor, stack, RN, segurança e workflow. Ativa no Cursor: [`.cursor/rules/minde-master.mdc`](../.cursor/rules/minde-master.mdc).
- **[Auditoria Técnica](audit/AUDITORIA-TECNICA.md)** — diagnóstico do repositório (commit `dc532e7`).
- **[Fase 1 — Correções de autorização](audit/FASE-1-CORRECOES.md)** — decisões, migrations, matriz de auth. **Status: validada no Supabase (24/08/2026).**

### Validação Supabase (Fase 1)

- **[Narrativa — passo a passo humano](testing/NARRATIVA-VALIDACAO-FASE-1.md)** — o que foi feito, na ordem, com decisões e lições.
- **[Roteiro técnico](testing/supabase-validacao.md)** — Partes A/B/C reutilizáveis + tabela de resultados.
- **[Resultados Parte A](testing/resultados-parte-a-2026-08-24.md)** — inventário do banco.
- **[Resultados Parte B](testing/resultados-parte-b-2026-08-24.md)** — falhas exploradas (pré-correção).
- **[Resultados Parte C](testing/resultados-parte-c-2026-08-24.md)** — regressão + C11/C14/B8.
- **[Planejamento pós-Parte A](testing/PLANEJAMENTO-POS-PARTE-A.md)** — sequência histórica (agora concluída).

### Validação Supabase (Fase 2)

- **[Parte D — roteiro passo a passo](testing/NARRATIVA-VALIDACAO-FASE-2-PARTE-D.md)** — helper, scripts e SQL.
- **[Resultados Parte D](testing/resultados-parte-d-2026-08-29.md)** — **Fase 2 validada (29/08/2026).**
- **[SQL Kit Parte D](testing/sql-kit-parte-d.sql)** — reset RN01, pedidos genéricos, limpeza.
- **[Fase 2 — correções](audit/FASE-2-CORRECOES.md)** — validada 29/08/2026.

### Validação Supabase (Fase 3)

- **[Parte E — roteiro passo a passo](testing/NARRATIVA-VALIDACAO-FASE-3-PARTE-E.md)** — RN04, RF10, admin.
- **[Resultados Parte E](testing/resultados-parte-e-2026-08-29.md)** — **Fase 3 validada (29/08/2026).**
- **[SQL Kit Parte E](testing/sql-kit-parte-e.sql)** — admin de teste, RN04.
- **[Fase 3 — correções](audit/FASE-3-CORRECOES.md)** — perfil completo, `/admin`, RF10.
### Validação Supabase (Fase 4)

- **[Parte F — roteiro passo a passo](testing/NARRATIVA-VALIDACAO-FASE-4-PARTE-F.md)** — rastreio, ViaCEP, admin auditoria.
- **[Resultados Parte F](testing/resultados-parte-f-2026-08-29.md)** — **Fase 4 validada (29/08/2026).**
- **[Fase 4 — correções](audit/FASE-4-CORRECOES.md)** — meio envio, ViaCEP, audit_log, bloqueio.

### Fase 5 (UI/UX)

- **[Planejamento Fase 5](audit/PLANEJAMENTO-FASE-5-UI-UX.md)** — UI/UX (blocos 5.0–5.9).
- **[Fase 5 — correções](audit/FASE-5-CORRECOES.md)** — resumo dos blocos + migrations.
- **[Parte G — roteiro visual](testing/NARRATIVA-VALIDACAO-FASE-5-PARTE-G.md)** — validação de UI/teclado.

## Rastreabilidade

```text
ref/ (fontes acadêmicas)
  → docs/requirements/ (índice)
  → docs/engineering/ (regras de implementação)
  → docs/audit/ (auditoria + correções)
  → docs/testing/ (validação no banco real)
  → src/ + supabase/ (código)
```
