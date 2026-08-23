# Fase 1 — Correções de autorização

Registro das mudanças aplicadas em resposta à [Auditoria Técnica](AUDITORIA-TECNICA.md). A auditoria permanece como retrato do commit `dc532e7` e não é reescrita.

**Status:** implementado, **pendente de validação contra o banco real** — ver [roteiro de validação](../testing/supabase-validacao.md).

---

## Decisões tomadas

| Tema | Decisão | Alternativas descartadas |
|---|---|---|
| SEC-01 | Trigger `BEFORE UPDATE` bloqueando alteração de `is_admin` por não-admin | Revogar privilégio de coluna; tabela `user_roles` separada. O trigger foi escolhido por preservar a possibilidade de uma futura tela administrativa promover outros usuários. |
| SEC-06 | Administrador lê todas as solicitações e cancela qualquer uma não finalizada | Somente leitura; remover a interface de admin |
| Cancelamento | Consumidor cancela apenas enquanto `pendente`, **mais** a nova RN06 (15 dias sem movimentação após o aceite) | Cancelar até `aceita`; cancelar a qualquer momento |
| CONFLITO-02 | Confirmados os 6 estados do código: `pendente → aceita → comprada → enviada → entregue`, mais `cancelada`. O RF04 do DRS será atualizado. | Adotar `atendida` do DRS |

---

## O que mudou

### Migrations

**`20260823120000_fase1_bloqueia_autopromocao_admin.sql`** — SEC-01

- Função `public.is_admin(uuid)`, `SECURITY DEFINER`, reutilizável dentro de policies sem recursão de RLS.
- Trigger `prevent_privilege_escalation_trigger` em `profiles`: rejeita alteração de `is_admin` por quem não é admin e congela `user_id`.
- Operações sem `auth.uid()` (SQL Editor, `service_role`) continuam permitidas — é por ali que os administradores são concedidos hoje.

**`20260823120100_fase1_autorizacao_solicitacoes.sql`** — SEC-02, SEC-04, SEC-05, SEC-06, SEC-07, RN06

- Função `public.is_doador(uuid)`, mesma finalidade.
- **Removidas** as duas policies genéricas de `UPDATE` em `solicitacoes`. Não resta nenhuma: toda escrita passa a exigir uma função de domínio.
- `aceitar_solicitacao(uuid)` — valida papel do ator, impede autoaceite e faz a transição em um único `UPDATE` condicionado a `status = 'pendente' AND doador_id IS NULL`, o que torna o aceite atômico sob concorrência.
- `cancelar_solicitacao(uuid)` — aplica a matriz de permissão de cancelamento, incluindo a RN06.
- Policy nova de `SELECT` para administradores.
- Policy de pendentes reescrita: agora exige `is_doador()`, fechando o SEC-07.

### Frontend

| Arquivo | Mudança |
|---|---|
| `src/lib/errors.ts` | Novo. `getErrorMessage()` extrai mensagem de `PostgrestError` com fallback genérico. |
| `src/components/DonorRequestCard.tsx` | `UPDATE` direto substituído por `supabase.rpc()` nas duas ações; `any` trocado por `Tables<"solicitacoes">`; `window.confirm` trocado por `AlertDialog`; rótulo e cor para o status `cancelada`. |
| `src/components/DonorRequestsList.tsx` | `useState<any[]>` tipado como `Solicitacao[]`. |
| `src/integrations/supabase/types.ts` | Bloco `Functions` preenchido com as quatro funções novas. |

---

## Matriz de autorização resultante

### `profiles`

| Operação | Quem | Observação |
|---|---|---|
| SELECT | O próprio | Inalterado |
| INSERT | O próprio | Inalterado; na prática quem cria é o trigger `handle_new_user` |
| UPDATE | O próprio, **exceto** `is_admin` e `user_id` | Novo bloqueio |
| DELETE | Ninguém | Inalterado — ver SEC-09, ainda em aberto |

### `solicitacoes`

| Operação | Consumidor | Doador | Administrador |
|---|---|---|---|
| SELECT | As próprias | Pendentes + as que aceitou | Todas |
| INSERT | As próprias (RN01 no trigger) | — | — |
| UPDATE direto | **Bloqueado** | **Bloqueado** | **Bloqueado** |
| `aceitar_solicitacao` | Não | Sim, se pendente e sem doador | Sim |
| `cancelar_solicitacao` | Se `pendente`, ou `aceita` há mais de 15 dias (RN06) | Não | Qualquer uma não finalizada |

---

## Riscos e pontos de atenção

1. **Não validado contra o banco real.** Se a Parte A do roteiro revelar policies criadas pelo painel e não versionadas, os `DROP POLICY` desta migration não vão alcançá-las e o SEC-02 continuará aberto por trás delas.

2. **`lint` e `build` — executados e aprovados** em 23/08/2026: `eslint` com 0 erros e 9 *warnings*, `vite build` concluído em 4,93 s com 2637 módulos. A primeira execução havia acusado 9 erros, **todos pré-existentes** e em arquivos que a Fase 1 não tocou; foram corrigidos à parte (ver seção "Correções de lint pré-existentes").

3. **`types.ts` foi editado à mão.** O arquivo é gerado; o bloco `Functions` foi preenchido manualmente porque o Supabase CLI não estava disponível. Regenerar com `supabase gen types typescript` assim que possível — o conteúdo deve ser equivalente.

4. **Admin ainda não promove outros usuários pela interface.** O trigger permite que um admin altere o `is_admin` de terceiros, mas a policy de UPDATE de `profiles` continua restrita ao próprio usuário. Uma tela administrativa exigirá uma policy adicional.

5. **Edição de solicitação ficou sem caminho.** O DRS §3.1 prevê "Editar solicitação" e não havia interface para isso; com a remoção do UPDATE genérico, essa operação passará a exigir função de domínio própria na Fase 3.

6. **RN06 mede a inatividade por `updated_at`.** Funciona porque só as funções de domínio escrevem na tabela. Se alguma rotina futura tocar a linha por outro motivo, o prazo reinicia indevidamente.

---

## Correções de lint pré-existentes

Mudança logicamente separada da Fase 1: o `npm run lint` já reprovava antes destas alterações, o que impedia validar o build (o encadeamento `&&` parava no lint). Nenhum destes arquivos tem relação com autorização.

| Arquivo | Erro | Correção |
|---|---|---|
| `tailwind.config.ts` | `require()` proibido | `import tailwindcssAnimate from "tailwindcss-animate"` |
| `src/components/ui/textarea.tsx` | interface vazia equivalente ao supertipo | convertida em `type` |
| `src/components/ui/command.tsx` | idem | convertida em `type` |
| `src/hooks/useAuth.tsx` | 5 ocorrências de `any` | `SignUpMetadata` e `AuthError \| null` |
| `src/components/BookRequestModal.tsx` | `catch (error: any)` | `getErrorMessage()` |

Permanecem 9 *warnings* (`react-refresh/only-export-components` nos primitivos shadcn e `react-hooks/exhaustive-deps` em `DonorRequestsList`). Não reprovam o lint e exigiriam mudança estrutural desproporcional agora — o `exhaustive-deps` some naturalmente quando a Fase 2 migrar as consultas para TanStack Query (ARQ-01).

---

## Fora do escopo desta fase

Permanecem abertos e planejados: BUG-01 (contagem de disponíveis sempre zero), BUG-04 (erros de consulta silenciados), SEC-03 (CHECK em `status`), SEC-09 (exclusão), MIG-01 (cadeia de migrations não reproduzível) e todo o fluxo das Fases 2 a 4.

### Novo achado — PERF-01: peso dos assets

O primeiro build bem-sucedido revelou o que a auditoria não pôde medir sem compilar:

| Artefato | Tamanho | Observação |
|---|---|---|
| `workflow-diagram.jpg` | **1.805 kB** | Servido sem otimização nem formato moderno |
| `index.js` | 564 kB (170 kB *gzip*) | Acima do limite de aviso do Vite |
| `index.css` | 65 kB (11 kB *gzip*) | Adequado |

A imagem pesa três vezes mais que todo o JavaScript da aplicação. Isso importa além do número: a plataforma atende pessoas que enfrentam dificuldade de acesso a material de estudo, população em que conexão limitada e franquia de dados móveis são comuns. Converter para WebP e redimensionar para a largura de exibição real resolve a maior parte sem tocar em código.

O bundle de 564 kB é consequência de importar todo o conjunto shadcn/Radix num app de 7 rotas; `React.lazy` por rota resolveria, mas é otimização de menor retorno que a imagem.
