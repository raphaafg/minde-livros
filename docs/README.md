# Documentação — MINDÊ LIVROS

Índice da documentação técnica e de engenharia do projeto. Materiais acadêmicos originais (PDFs, diagramas de referência) ficam em [`ref/`](../ref/).

## Estrutura

| Pasta | Conteúdo |
|---|---|
| [`engineering/`](engineering/) | Regras de engenharia, padrões e diretrizes para desenvolvimento |
| [`audit/`](audit/) | Relatórios de auditoria técnica e análises de qualidade |
| [`requirements/`](requirements/) | Índice e rastreabilidade em relação ao DRS |
| [`testing/`](testing/) | Roteiros de validação manual e regressão |

## Documentos principais

- **[Regra Mestra de Engenharia](engineering/master-engineering-rule.md)** — papel do agente/desenvolvedor, stack, regras de negócio, segurança e workflow obrigatório. Versão ativa no Cursor: [`.cursor/rules/minde-master.mdc`](../.cursor/rules/minde-master.mdc).
- **[Auditoria Técnica](audit/AUDITORIA-TECNICA.md)** — diagnóstico do repositório (commit `dc532e7`): rastreabilidade RF/RN, achados de segurança, bugs e plano de correção.
- **[Fase 1 — Correções de autorização](audit/FASE-1-CORRECOES.md)** — decisões, mudanças aplicadas e matriz de autorização resultante.
- **[Validação no Supabase](testing/supabase-validacao.md)** — roteiro para inventariar o banco real, reproduzir as falhas e validar as correções da Fase 1.

## Rastreabilidade

```text
ref/ (fontes acadêmicas)
  → docs/requirements/ (índice)
  → docs/engineering/ (regras de implementação)
  → docs/audit/ (validação contra implementação)
  → src/ + supabase/ (código)
```
