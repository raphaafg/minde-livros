# Documentação — MINDÊ LIVROS

Índice da documentação técnica do projeto. Materiais acadêmicos originais (proposta de tema, documento de requisitos e diagrama de classes) ficam em [`ref/`](../ref/).

## Estrutura

| Pasta / Arquivo | Conteúdo |
|---|---|
| [`ONBOARDING.md`](ONBOARDING.md) | Guia de configuração do ambiente local para novos colaboradores |
| [`audit/`](audit/) | Relatórios de auditoria técnica, planejamento e correções por fase |
| [`requirements/`](requirements/) | Índice e rastreabilidade em relação ao DRS |
| [`testing/`](testing/) | Roteiros de validação, scripts SQL e resultados dos testes |

## Documentos principais

### Auditoria e correções

- **[Auditoria Técnica](audit/AUDITORIA-TECNICA.md)** — diagnóstico inicial do repositório.
- **[Fase 1 — Correções de autorização](audit/FASE-1-CORRECOES.md)** — decisões, migrations e matriz de autorização.
- **[Fase 2 — Correções](audit/FASE-2-CORRECOES.md)** — fluxo completo de solicitações e integrações.
- **[Fase 3 — Correções](audit/FASE-3-CORRECOES.md)** — perfil completo, painel `/admin` e RF10.
- **[Fase 4 — Correções](audit/FASE-4-CORRECOES.md)** — meio de envio, ViaCEP, `audit_log` e bloqueio.
- **[Fase 5 — Correções](audit/FASE-5-CORRECOES.md)** — melhorias de UI/UX e ajustes de papel de usuário.

### Validação no Supabase

- **[Roteiro técnico](testing/supabase-validacao.md)** — Partes A, B e C + checklist resumido.
- **[Narrativa — Fase 1](testing/NARRATIVA-VALIDACAO-FASE-1.md)** — inventário, reprodução, correção e regressão.
- **[Resultados Parte A](testing/resultados-parte-a-2026-08-24.md)** | **[Parte B](testing/resultados-parte-b-2026-08-24.md)** | **[Parte C](testing/resultados-parte-c-2026-08-24.md)**
- **[Parte D — roteiro](testing/NARRATIVA-VALIDACAO-FASE-2-PARTE-D.md)** | **[Resultados Parte D](testing/resultados-parte-d-2026-08-29.md)** | **[SQL Kit Parte D](testing/sql-kit-parte-d.sql)**
- **[Parte E — roteiro](testing/NARRATIVA-VALIDACAO-FASE-3-PARTE-E.md)** | **[Resultados Parte E](testing/resultados-parte-e-2026-08-29.md)** | **[SQL Kit Parte E](testing/sql-kit-parte-e.sql)**
- **[Parte F — roteiro](testing/NARRATIVA-VALIDACAO-FASE-4-PARTE-F.md)** | **[Resultados Parte F](testing/resultados-parte-f-2026-08-29.md)**
- **[Parte G — roteiro visual](testing/NARRATIVA-VALIDACAO-FASE-5-PARTE-G.md)** — validação de UI/acessibilidade.
