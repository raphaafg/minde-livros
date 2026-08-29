# Requisitos — rastreabilidade

Este diretório indexa os requisitos do projeto. O documento oficial está em:

- **[DRS (PDF)](../../ref/requirements/MINDÊ%20LIVROS%20-%20REQUISITOS%201.pdf)**

## Resumo (DRS)

### Requisitos funcionais

| ID | Descrição |
|---|---|
| RF01 | Cadastro e login de consumidores e doadores |
| RF02 | Pesquisa de livros via API externa |
| RF03 | Solicitação de até 1 livro por mês |
| RF04 | Consumidor visualiza status das solicitações |
| RF05 | Consumidor confirma recebimento |
| RF06 | Doador visualiza solicitações disponíveis |
| RF07 | Doador aceita solicitação e registra compra |
| RF08 | Doador insere código de rastreio |
| RF09 | Avaliações mútuas |
| RF10 | Relatórios de contagem |

### Regras de negócio

| ID | Descrição |
|---|---|
| RN01 | 1 livro por mês por consumidor |
| RN02 | Conclusão após confirmação de recebimento |
| RN03 | Rastreio obrigatório para validar compra |
| RN04 | Perfil completo exigido para solicitar/doar |
| RN05 | Bloqueio de contas por fraude/descumprimento |

### Regras novas (não constam do DRS original)

Registradas conforme §44 da regra de engenharia — requisitos propostos durante a evolução do projeto devem ser identificados como tal, não incorporados silenciosamente ao documento acadêmico.

| ID | Descrição | Origem | Status |
|---|---|---|---|
| RN06 | Após o aceite, se o doador não movimentar a solicitação por **15 dias**, o consumidor pode cancelá-la | Decisão de produto, 23/08/2026 | Implementada — `cancelar_solicitacao()` |
| RN07 | Comentário de avaliação opcional nos primeiros 30 dias após entrega; obrigatório depois | Decisão de produto, 29/08/2026 | Implementada — `registrar_avaliacao()` |

**Motivação da RN06:** sem ela, uma solicitação aceita e abandonada prenderia o consumidor indefinidamente. Como o trigger da RN01 desconsidera solicitações canceladas, o cancelamento devolve ao consumidor o direito de solicitar outro livro no mesmo mês. Após `comprada`/`enviada`, o consumidor não cancela (decisão Fase 2).

**Em aberto:** nenhum (RN04 planejada para Fase 3 — ver [`PLANEJAMENTO-FASE-3.md`](../audit/PLANEJAMENTO-FASE-3.md)).

**Divergência documentada (CONFLITO-03):** perfil completo na Fase 3 = nome + telefone + endereço apenas; CPF/renda/data nascimento do DRS **não** serão coletados (decisão LGPD, 29/08/2026).

## Status da implementação

Ver matriz completa em [`docs/audit/AUDITORIA-TECNICA.md`](../audit/AUDITORIA-TECNICA.md), seção 3.

## Diagrama de classes

- [`ref/diagrams/class-diagram-minde-livros.png`](../../ref/diagrams/class-diagram-minde-livros.png)
