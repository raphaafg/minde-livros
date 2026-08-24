# Documentação — MINDÊ LIVROS

Índice da documentação técnica e de engenharia do projeto. Materiais acadêmicos originais (PDFs, diagramas de referência) ficam em [`ref/`](../ref/).

## Estrutura

| Pasta | Conteúdo |
|---|---|
| [`engineering/`](engineering/) | Regras de engenharia, padrões e diretrizes para desenvolvimento |
| [`audit/`](audit/) | Relatórios de auditoria técnica e análises de qualidade |
| [`requirements/`](requirements/) | Índice e rastreabilidade em relação ao DRS |
| [`testing/`](testing/) | Roteiros de validação, resultados e narrativa da Fase 1 |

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

## Rastreabilidade

```text
ref/ (fontes acadêmicas)
  → docs/requirements/ (índice)
  → docs/engineering/ (regras de implementação)
  → docs/audit/ (auditoria + correções)
  → docs/testing/ (validação no banco real)
  → src/ + supabase/ (código)
```
