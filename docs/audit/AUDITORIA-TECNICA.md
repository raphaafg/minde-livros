# MINDÊ LIVROS — Auditoria Técnica

**Data:** 23/08/2026
**Commit auditado:** `dc532e7` (Fix: Admin user cannot perform donor actions)
**Escopo:** código-fonte completo em `src/`, migrations em `supabase/migrations/`, configuração do projeto, e rastreabilidade contra o Documento de Requisitos de Software (DRS) em `ref/requirements/` e o diagrama de classes em `ref/diagrams/`.
**Alterações no código:** nenhuma. Este documento é apenas diagnóstico.

---

## 1. Método e limites da auditoria

A análise foi feita sobre o que está **versionado no repositório**. Isso é importante porque o Supabase permite alterar policies, funções e colunas diretamente pelo painel, sem gerar migration. Sempre que uma conclusão depender do estado real do banco em produção, ela está marcada como **NECESSITA VERIFICAÇÃO**.

Classificação usada:

- **KNOWN** — verificado diretamente no código/migrations do repositório.
- **INFERIDO** — deduzido do comportamento do PostgreSQL/PostgREST, com alta confiança, mas sem execução.
- **NECESSITA VERIFICAÇÃO** — depende do estado do banco em produção.

Não foi possível executar `npm run lint` nem `npm run build`: o diretório `node_modules` não existe neste ambiente. Nenhuma afirmação deste relatório depende da execução desses comandos.

### Detalhe do PostgreSQL que sustenta boa parte da análise

Em policies de `UPDATE`, quando `WITH CHECK` é omitido, o PostgreSQL reaproveita a expressão `USING` também para validar a **linha resultante**. Nenhuma das policies de UPDATE do projeto declara `WITH CHECK`. Consequência prática: as policies controlam **quais linhas** podem ser alteradas, mas **não controlam quais colunas** podem ser alteradas nem para quais valores. Esse é o eixo central dos achados SEC-01 e SEC-02.

Outro ponto: múltiplas policies permissivas sobre a mesma tabela e operação são combinadas com **OR**. Em `solicitacoes` existem duas policies de SELECT e duas de UPDATE, e o efeito real é a união delas.

---

## 2. Sumário executivo

O projeto tem uma base sólida de front-end (React 18 + TypeScript + shadcn/Radix, identidade visual consistente, responsividade razoável) e um fluxo funcional completo apenas para **busca de livro e criação de solicitação**. A partir do aceite da doação, o produto está incompleto e, nos pontos em que existe, apoiado quase inteiramente em validação de interface.

Dos 10 requisitos funcionais do DRS, 3 estão plenamente atendidos, 2 parcialmente e 5 não implementados. Das 5 regras de negócio, **apenas a RN01 tem enforcement no banco** — e é, de longe, a parte mais bem construída do sistema.

Contagem de achados:

| Severidade | Qtd. | Achados |
|---|---|---|
| Crítica | 2 | SEC-01, SEC-02 |
| Alta | 4 | SEC-03, SEC-04, SEC-06, DOM-06 |
| Média | 9 | SEC-05, SEC-07, SEC-09, MIG-01, BUG-01, BUG-02, BUG-03, ARQ-01, ARQ-07 |
| Baixa | 8 | SEC-08, BUG-04, BUG-05, ARQ-02, ARQ-03, ARQ-05, ARQ-06, UX-01/02 |

**O achado mais urgente é o SEC-01: qualquer usuário autenticado consegue se tornar administrador com uma única requisição HTTP.**

---

## 3. Rastreabilidade: requisito → implementação

### 3.1 Requisitos Funcionais

| Req. | Descrição (DRS) | Situação | Onde está / o que falta |
|---|---|---|---|
| RF01 | Cadastro e login de consumidores e doadores | **Atendido** | `src/pages/Auth.tsx`, `src/hooks/useAuth.tsx`, trigger `handle_new_user` cria o perfil. Coleta apenas nome, e-mail, senha e tipo — ver DOM-04. |
| RF02 | Pesquisar livros por título, autor ou ISBN via API externa | **Atendido** | `src/hooks/useGoogleBooks.tsx` + `src/pages/Solicitar.tsx`. Normaliza a resposta do Google em `BookSearchResult`, conforme §18 da regra. Ressalvas em ARQ-07. |
| RF03 | Consumidor pode solicitar até 1 livro por mês | **Atendido** | `BookRequestModal.tsx` insere; trigger `check_monthly_request_limit` garante no banco. Único requisito com enforcement server-side. |
| RF04 | Consumidor visualiza o status de suas solicitações | **Não implementado** | Não existe rota nem tela. `App.tsx` tem 7 rotas e nenhuma delas lista as solicitações do consumidor. Os dados existem no banco e são inacessíveis pela interface. |
| RF05 | Consumidor confirma o recebimento do livro | **Não implementado** | Nenhum código escreve `data_entrega` nem `status = 'entregue'`. |
| RF06 | Doador visualiza lista de solicitações disponíveis | **Atendido** | `DonorRequestsList.tsx`, aba "Disponíveis". |
| RF07 | Doador aceita solicitação e registra a compra | **Parcial / provavelmente quebrado** | O aceite existe em `DonorRequestCard.tsx:22-52`, mas ver SEC-04. O registro de compra (`data_compra`, `status = 'comprada'`) não existe em lugar nenhum. |
| RF08 | Doador insere código de rastreio | **Não implementado** | A coluna `codigo_rastreio` existe desde a primeira migration e nenhum código do repositório escreve nela. |
| RF09 | Avaliações de ambos os lados | **Não implementado** | As 4 colunas (`avaliacao_*`, `comentario_*`) existem, sem UI. |
| RF10 | Relatórios de contagem de solicitações e doações | **Parcial** | `DonorDashboard.tsx` mostra 4 métricas ao doador. Uma delas está sempre zerada (BUG-01). Não há contagem para o consumidor nem relatório administrativo. |

### 3.2 Requisitos Não Funcionais

| Req. | Descrição (DRS) | Situação |
|---|---|---|
| RNF01 | Back-end em Python com MySQL | **Divergência arquitetural conhecida** — ver CONFLITO-01. Implementado com Supabase/PostgreSQL. |
| RNF02 | Interface responsiva e acessível | **Parcial** — layout responsivo consistente (grids `md:`/`lg:`, container). Acessibilidade não auditada formalmente; ver UX-01 e UX-02. |
| RNF03 | Integração com Google Books e Open Library | **Parcial** — só Google Books. A regra §4 determina não implementar Open Library sem aprovação, então isto está correto como está. |
| RNF04 | GitHub para versionamento | **Atendido** — 15 commits. |
| RNF05 | Trello para gestão de tarefas | Fora do escopo do código. |
| RNF06 | Autenticação segura com hash de senha | **Atendido** — delegado ao Supabase Auth. Nenhuma senha trafega ou é armazenada pela aplicação; `profiles` não tem campo de senha. Correto. |
| RNF07 | Resposta das APIs externas em até 5s | **Não verificável / não garantido** — não há timeout nem medição em `useGoogleBooks`. Ver ARQ-07. |

### 3.3 Regras de Negócio

| Regra | Descrição (DRS) | Situação |
|---|---|---|
| RN01 | 1 livro por mês por consumidor | **Implementada corretamente no banco.** Trigger `BEFORE INSERT` com `SECURITY DEFINER` e `search_path` fixado (migration `20250911160018`). Desconsidera canceladas, como esperado. |
| RN02 | Pedido só concluído após confirmação do consumidor | **Não implementada** — o estado `entregue` é inalcançável (RF05 ausente). |
| RN03 | Doador deve inserir rastreio para validar a compra | **Não implementada** — RF08 ausente. |
| RN04 | Perfis incompletos não podem solicitar nem doar | **Não implementada** — ver DOM-04. |
| RN05 | Bloqueio de contas por fraude/descumprimento | **Não implementada** — não existe `status_conta` nem auditoria. |

### 3.4 Diagrama de classes × banco implementado

O diagrama em `ref/diagrams/class-diagram-minde-livros.png` modela 9 classes. O banco tem 2 tabelas.

| Classe do diagrama | Situação no banco |
|---|---|
| `Usuario` (abstrata) + `Consumidor` / `Doador` / `Administrador` | Achatado em `profiles` com discriminador `tipo_usuario` + flag `is_admin`. Simplificação legítima e coerente com a §47 (não superengenharia). |
| `SolicitacaoLivro` | `solicitacoes` (parcial: sem `limiteMensalOk`, sem `observacoes`) |
| `AtendimentoDoacao` | **Ausente** — fundido dentro de `solicitacoes` (`doador_id`, `data_*`, `codigo_rastreio`). Simplificação aceitável, mas explica por que não há entidade de doação separada. |
| `Avaliacao` | **Ausente** — fundida em 4 colunas de `solicitacoes`. |
| `Auditoria` | **Ausente** — nada equivalente (§31). |
| `Relatorio` | **Ausente** — só o dashboard do doador. |
| `IntegracaoAPIsLivros` | Equivalente funcional em `useGoogleBooks.tsx`. |
| Atributos `perfilCompleto`, `statusConta`, `renda`, `cpf`, `dataNascimento`, `creditosMensais`, `contagemPedidos`, `contagemDoacoes` | **Ausentes** de `profiles`. |

---

## 4. Achados de segurança

### SEC-01 — Escalonamento de privilégio para administrador — **CRÍTICA** — KNOWN

**Onde:** `supabase/migrations/20250908140506_*.sql` (policy) combinada com `20251105131417_*.sql` (coluna).

A policy de UPDATE de `profiles` é:

```sql
CREATE POLICY "Users can update their own profile"
ON public.profiles FOR UPDATE
USING (auth.uid() = user_id);
```

A coluna `is_admin` foi adicionada 2 meses depois, sem revisitar a policy. Como a policy restringe **linha** mas não **coluna**, qualquer usuário autenticado pode executar, direto contra a API REST do Supabase (sem passar pela interface):

```
PATCH /rest/v1/profiles?user_id=eq.<seu-uuid>
Body: { "is_admin": true }
```

O tipo gerado confirma que a coluna é atualizável: `is_admin?: boolean` no bloco `Update` de `src/integrations/supabase/types.ts:53`.

Isso viola diretamente a §17 da regra do projeto ("Do not allow normal users to update their own administrative status").

**Nota de precisão:** `user_id` **não** pode ser sequestrado. Como não há `WITH CHECK`, o PostgreSQL aplica a mesma expressão `USING` à linha resultante, então uma tentativa de apontar o perfil para outro usuário é rejeitada. O problema está restrito a `is_admin` — e a qualquer coluna sensível que venha a ser adicionada no futuro pelo mesmo caminho.

**Correção recomendada:** nova migration com `WITH CHECK` que congele as colunas sensíveis, comparando com a linha antiga. Como policies não têm acesso direto a `OLD` em `WITH CHECK`, o padrão adequado aqui é uma das duas opções: (a) trigger `BEFORE UPDATE` que rejeite mudança de `is_admin` quando o autor não for admin, ou (b) mover `is_admin` para uma tabela `user_roles` separada, sem policy de escrita para o papel `authenticated`. A opção (b) é a recomendada pela documentação do Supabase e elimina a classe inteira do problema.

---

### SEC-02 — Consumidor e doador podem alterar qualquer coluna da solicitação — **CRÍTICA** — KNOWN

**Onde:** `supabase/migrations/20250911155329_*.sql`.

```sql
CREATE POLICY "Consumidores podem atualizar suas próprias solicitações"
ON public.solicitacoes FOR UPDATE TO authenticated
USING (auth.uid() = consumidor_id);

CREATE POLICY "Doadores podem atualizar solicitações que aceitaram"
ON public.solicitacoes FOR UPDATE TO authenticated
USING (auth.uid() = doador_id);
```

Mesmo problema do SEC-01, com consequências de negócio maiores. Um consumidor pode, sobre a **própria** solicitação:

- definir `doador_id = <seu próprio uuid>`, tornando-se doador de si mesmo;
- avançar `status` direto para `entregue`, pulando todo o ciclo de vida;
- preencher `codigo_rastreio`, `data_compra`, `data_envio`, `data_entrega` com valores arbitrários;
- escrever `avaliacao_doador` e `comentario_doador`, que deveriam pertencer ao doador;
- reatribuir a solicitação a outro doador qualquer.

Como as duas policies são combinadas com OR, a linha resultante só precisa satisfazer **uma** delas, e "ser o consumidor da linha" já basta.

Isso inviabiliza qualquer relatório ou métrica de confiança do sistema (RF10) e torna a RN02 e a RN03 inaplicáveis mesmo depois de implementadas, porque o consumidor pode simular o fluxo inteiro sozinho.

---

### SEC-03 — `status` aceita qualquer string — **ALTA** — KNOWN

A coluna é `status TEXT NOT NULL DEFAULT 'pendente'`, sem `CHECK` e sem enum. Combinada com o SEC-02, um usuário pode gravar `status = 'qualquer_coisa'`. A interface então renderiza um `Badge` sem classe de cor e com label `undefined` (ver BUG-03).

Não existe nenhuma validação de **transição** em lugar algum — nem no banco, nem no cliente. A §9 da regra exige tratar `status` como máquina de estados; hoje é um campo de texto livre.

---

### SEC-04 — O aceite de doação provavelmente não funciona — **ALTA** — INFERIDO / NECESSITA VERIFICAÇÃO

**Onde:** `src/components/DonorRequestCard.tsx:28-36`.

```typescript
const { error } = await supabase
  .from('solicitacoes')
  .update({ doador_id: user.id, status: 'aceita' })
  .eq('id', solicitacao.id);
if (error) throw error;
```

Pelas policies versionadas, um doador só passa no `USING` se `auth.uid() = doador_id`. Numa solicitação pendente, `doador_id` é `NULL`, a comparação resulta em `NULL` (não em `true`), e a linha fica invisível para o UPDATE. O consumidor da linha também não é o doador. **Nenhuma policy permite reivindicar uma solicitação pendente.**

O resultado é o pior caso possível: o PostgREST **não retorna erro** para um UPDATE que afeta zero linhas. O código não usa `.select()` nem verifica a contagem, então `error` é `null`, o toast "Solicitação aceita!" aparece, `onUpdate()` recarrega a lista, e a solicitação continua pendente.

**NECESSITA VERIFICAÇÃO:** se o botão funciona hoje em produção, então existe uma policy criada manualmente pelo painel do Supabase que não está versionada — o que é, por si só, um problema de rastreabilidade e reprodutibilidade (a migration chain não reconstrói o ambiente real).

---

### SEC-05 — Condição de corrida no aceite — **MÉDIA** — KNOWN

O UPDATE não filtra por `status = 'pendente'` nem por `doador_id IS NULL`. Dois doadores que carregarem a lista ao mesmo tempo e clicarem em "Aceitar Doação" na mesma solicitação: o último a gravar sobrescreve o primeiro, e ambos veem mensagem de sucesso. A §29 e a §30 da regra exigem atomicidade aqui.

A correção natural é uma função `SECURITY DEFINER` (`aceitar_solicitacao(p_id uuid)`) que faça o UPDATE condicionado ao estado atual e retorne a linha afetada — o que resolve SEC-04, SEC-05 e parte do SEC-02 de uma vez.

---

### SEC-06 — Privilégio de administrador é puramente cosmético — **ALTA** — KNOWN

**Onde:** `src/components/DonorRequestsList.tsx:16-42` e `DonorRequestCard.tsx:167`.

O componente lê `is_admin` do perfil e usa a flag para decidir **o que renderizar**: mostra a aba "Minhas Doações" com todas as solicitações e libera o botão "Cancelar Solicitação". Nenhuma policy do banco concede qualquer poder adicional a administradores.

Duas consequências concretas:

1. A consulta "admin vê todas" (`minhasQuery.neq('status', 'pendente')`) é filtrada pela RLS de SELECT, que só devolve linhas onde o admin é o consumidor ou o doador. **Na prática o admin vê uma lista vazia**, não todas as doações.
2. O botão "Cancelar Solicitação" do admin executa um UPDATE em linha de terceiro, que a RLS bloqueia — e, de novo, sem erro, porque afeta zero linhas. O toast dirá "Solicitação cancelada" e nada terá acontecido.

Os dois últimos commits (`238158d`, `dc532e7`) tratam da área do doador e do admin apenas na camada de interface. A §16 da regra é explícita: "An administrator privilege must not depend exclusively on hiding/showing UI buttons."

---

### SEC-07 — Exposição de dados pessoais nas solicitações pendentes — **MÉDIA** — KNOWN

```sql
CREATE POLICY "Doadores podem visualizar solicitações pendentes"
ON public.solicitacoes FOR SELECT TO authenticated
USING (status = 'pendente' OR auth.uid() = doador_id);
```

A policy não verifica se o leitor é doador. **Qualquer usuário autenticado** — inclusive um consumidor, inclusive uma conta criada só para isso — lê todas as solicitações pendentes, com `consumidor_id` e o texto de `justificativa`.

A `justificativa` é campo livre em que o solicitante descreve por que precisa do livro; na prática, tende a conter informação sobre situação socioeconômica, escolar ou familiar. Isso é dado pessoal e, dependendo do conteúdo, sensível. As §32 e §33 da regra pedem minimização e limitação de finalidade.

Ponto positivo: a RLS de `profiles` é restrita ao próprio usuário, então o `consumidor_id` não é resolvível para nome/e-mail/endereço pela API. Isso limita o dano — mas também é o motivo pelo qual a interface do doador não consegue mostrar quem solicitou, e vai virar um obstáculo real quando o fluxo de envio precisar do endereço de entrega.

---

### SEC-08 — `.env` versionado e configuração duplicada — **BAIXA** — KNOWN

`.env` está rastreado pelo git e não consta no `.gitignore`. Contém `VITE_SUPABASE_URL`, `VITE_SUPABASE_PROJECT_ID` e `VITE_SUPABASE_PUBLISHABLE_KEY`.

Verifiquei o payload do JWT: `"role":"anon"`. É a chave pública, que pela §14 pode legitimamente existir no front-end — e de fato já está hardcoded em `src/integrations/supabase/client.ts:6`. **Não há vazamento de credencial privilegiada.** O `service_role` não aparece em lugar nenhum do repositório.

Ainda assim, três problemas de higiene: (a) o `.env` é configuração morta — `rg` confirma que nada no código lê `import.meta.env`, então o arquivo existe e não é usado; (b) não há `.env.example`; (c) versionar `.env` cria o hábito que eventualmente vaza a chave errada.

---

### SEC-09 — Nenhuma policy de DELETE — **MÉDIA** — KNOWN

Nem `profiles` nem `solicitacoes` têm policy de `DELETE`, o que significa que a operação é negada para todos. O DRS prevê "Excluir perfil" para ambos os atores (seções 3.1 e 3.2) e "Excluir solicitação" para o consumidor (seção 3.1).

Vale registrar que negar DELETE não é necessariamente errado — para um sistema com histórico de doações, exclusão lógica costuma ser preferível a exclusão física, e a §13 da regra pede que se pergunte "Is physical deletion desirable?". O achado aqui é que **não houve decisão**: o requisito existe e não foi endereçado nem por DELETE nem por soft delete.

---

## 5. Achados de banco e migrations

### MIG-01 — A cadeia de migrations não é reproduzível — **MÉDIA** — INFERIDO

As migrations `20250911155630` e `20250911155708` fazem a mesma coisa. A primeira executa `DROP TABLE IF EXISTS public.livros` enquanto `solicitacoes.livro_id` ainda tem uma foreign key apontando para ela — o PostgreSQL aborta com "cannot drop table livros because other objects depend on it". A segunda é a tentativa corrigida: remove a constraint primeiro.

Ou seja, a `20250911155630` provavelmente falhou quando foi aplicada e ficou no repositório assim mesmo. Num `supabase db reset` ou numa reconstrução do ambiente do zero, a cadeia quebra nesse ponto.

Além disso, ela tenta `ADD COLUMN google_books_id TEXT NOT NULL` sem default (falharia em tabela com linhas), enquanto a versão corrigida usa `NOT NULL DEFAULT ''`.

Para um projeto acadêmico, isso importa: o avaliador não consegue reconstruir o banco a partir do repositório. A §11 proíbe editar migration já aplicada, então a correção adequada é documentar a situação e, se for necessário reproduzir do zero, adicionar uma migration de consolidação — decisão que precisa da sua aprovação por envolver histórico.

### Observação positiva sobre o trigger de RN01

`check_monthly_request_limit` está bem feito: é `BEFORE INSERT`, roda com `SECURITY DEFINER` (para enxergar solicitações de outros usuários apesar da RLS), tem `search_path` fixado em `public` — corrigido explicitamente na migration `20250911160018`, o que era exatamente a vulnerabilidade certa a corrigir — e ignora canceladas. É a peça mais bem construída do sistema e deve servir de referência para as demais regras.

Ressalva menor: o front-end detecta essa exceção por comparação de string (`error.message?.includes('solicitar um livro por mês')` em `BookRequestModal.tsx:51`). Se a mensagem mudar, o usuário passa a receber "Erro ao enviar solicitação. Tente novamente.", que é enganoso. Um `ERRCODE` customizado no `RAISE EXCEPTION` seria mais robusto.

---

## 6. Bugs funcionais

### BUG-01 — Card "Disponíveis" sempre mostra zero — KNOWN

`src/components/DonorDashboard.tsx:32-35` e `:49`:

```typescript
const { data: pendentes } = await supabase
  .from('solicitacoes')
  .select('*', { count: 'exact', head: true })
  .eq('status', 'pendente');
// ...
pendentes: pendentes?.length || 0
```

Com `head: true` o PostgREST não retorna corpo: `data` é `null` e a contagem vem em `count`, que é descartado na desestruturação. O resultado é sempre `0`, mesmo com solicitações pendentes visíveis na aba ao lado — inconsistência visível para o usuário.

### BUG-02 — Sucesso reportado em operações que não alteraram nada — KNOWN

`DonorRequestCard.tsx:36` e `:64`. Nenhum dos dois handlers usa `.select()` ou verifica linhas afetadas. Combinado com SEC-04 e SEC-06, produz feedback falso-positivo em duas das três ações do doador/admin. É a causa raiz de o problema não ter sido percebido antes.

### BUG-03 — Status `cancelada` não tem rótulo nem cor — KNOWN

`DonorRequestCard.tsx:82-96`: os mapas `statusColors` e `statusLabels` cobrem `pendente`, `aceita`, `comprada`, `enviada` e `entregue`, mas não `cancelada`. Como a aba "Minhas Doações" do admin usa `.neq('status', 'pendente')`, canceladas entram na lista e renderizam um badge sem cor e com texto vazio.

### BUG-04 — Erros de consulta silenciados — KNOWN

`DonorRequestsList.tsx:16-44` desestrutura apenas `data` em três consultas, descartando `error`. Uma falha de rede ou de RLS produz lista vazia com a mensagem "Não há solicitações disponíveis no momento" em vez de um estado de erro. A §27 e a §28 pedem tratamento explícito de `error` como estado distinto de `empty`.

### BUG-05 — `.single()` sem tratamento de ausência — BAIXA

`Doar.tsx:27-31` e `DonorRequestsList.tsx:16-20` usam `.single()`, que retorna erro quando não há exatamente uma linha. Se o perfil não existir (falha do trigger de criação, por exemplo), o usuário cai silenciosamente no caminho "não é doador". `.maybeSingle()` com tratamento explícito é o padrão correto.

---

## 7. Achados de arquitetura e qualidade

### ARQ-01 — TanStack Query, Zod e React Hook Form instalados e não usados — MÉDIA

`QueryClientProvider` está montado em `App.tsx:18` e nenhum `useQuery`/`useMutation` existe no projeto (busca por regex em todo o `src/`: zero ocorrências fora de `components/ui/form.tsx`). Todo o acesso a dados é `useState` + `useEffect` + `fetch` manual, com recarga completa via callback `onUpdate`.

O mesmo vale para Zod e React Hook Form: os dois formulários do projeto (`Auth.tsx` e `BookRequestModal.tsx`) usam `FormData` cru e validação manual. A confirmação de senha em `Auth.tsx:36` é a única validação de formulário do sistema.

Isso não é um bug, mas a §20 e a §22 da regra apontam para o caminho oposto, e o custo aparece na forma de estados de carregamento duplicados e ausência de invalidação de cache.

### ARQ-02 — Uso difundido de `any` — BAIXA

`solicitacao: any` (`DonorRequestCard.tsx:12`), `useState<any[]>` (`DonorRequestsList.tsx:8-9`), `catch (error: any)` em 4 lugares, `metadata?: any` (`useAuth.tsx:9`). Os tipos gerados do Supabase existem em `types.ts` e não são aproveitados nos componentes. Contraria a §21.

### ARQ-03 — Ausência de camada de serviço — BAIXA

Chamadas ao Supabase espalhadas por 5 componentes/páginas, com a lógica de negócio embutida nos handlers de clique. Para o tamanho atual é tolerável; a §39 sugere extrair quando crescer. Recomendo tratar isso junto com a correção do fluxo de aceite, não antes.

### ARQ-04 — `status` sem tipo de domínio — BAIXA

`status: string` nos tipos gerados, sem `type SolicitacaoStatus` no código. A §21 dá o exemplo exato do que falta. Depende de resolver antes o CONFLITO-02 (vocabulário).

### ARQ-05 — Configuração morta — BAIXA

`.env` não é lido por nada; `client.ts` tem URL e chave hardcoded. O arquivo é marcado como gerado ("This file is automatically generated. Do not edit it directly."), então a §42 pede cautela: a correção adequada é ajustar a geração ou documentar a edição manual, não sobrescrever o arquivo sem explicação.

### ARQ-06 — Nenhum teste automatizado — BAIXA (mas relevante para o contexto acadêmico)

Não há framework de testes nem script `test` no `package.json`. A §34 lista exatamente os cenários que deveriam ser cobertos primeiro, e todos eles são justamente os pontos frágeis desta auditoria: limite mensal, aceite duplicado, edição por terceiro, auto-promoção a admin, transição inválida.

### ARQ-07 — Resiliência da integração com Google Books — MÉDIA

`useGoogleBooks.tsx`:

- Sem timeout e sem `AbortController`. O RNF07 estabelece limite de 5 segundos e não há nada que o garanta ou meça.
- Buscas concorrentes não são canceladas: digitar rápido e buscar duas vezes pode fazer a resposta antiga sobrescrever a nova.
- `langRestrict=pt` restringe silenciosamente o catálogo; livros técnicos em inglês, comuns em contexto de estudo, simplesmente não aparecem. Pode ser intencional, mas está indocumentado.
- A mensagem de erro exibida ao usuário é `err.message`, ou seja, texto técnico cru na interface — a §19 e a §27 pedem separação entre diagnóstico e mensagem ao usuário.

Ponto positivo: `encodeURIComponent` está aplicado corretamente na query, e a normalização para `BookSearchResult` segue exatamente o modelo recomendado pela §18, o que deixa o sistema pronto para um segundo provedor.

### ARQ-08 — Proteção de rota no corpo do componente — BAIXA

`Solicitar.tsx:23-28` protege a rota com `useEffect` + `navigate`, o que causa um render intermediário antes do redirecionamento. Não é falha de segurança (a RLS é quem protege os dados), mas um componente `<ProtectedRoute>` seria mais limpo e reutilizável.

---

## 8. Interface e acessibilidade

- **UX-01** — `onKeyPress` (`Solicitar.tsx:127`) está depreciado no React; o correto é `onKeyDown`. Além disso o campo de busca não está dentro de um `<form>`, o que remove o comportamento nativo de submit e a semântica esperada por leitores de tela.
- **UX-02** — `window.confirm()` em `DonorRequestCard.tsx:55` para confirmar cancelamento, com `AlertDialog` do shadcn disponível e já instalado. Diálogo nativo quebra a identidade visual (§24) e tem controle de foco inferior (§25).
- **UX-03** — Estados assíncronos: `loading` e `empty` estão implementados na maioria dos componentes; `error` não tem representação visual em nenhum deles (consequência do BUG-04). A §28 pede os cinco estados.
- **Pontos positivos** — `alt` descritivo nas capas de livro, `Label`/`htmlFor` corretos nos formulários, botões desabilitados durante submissão evitando duplo envio, contador de caracteres na justificativa, grids responsivos consistentes.

---

## 9. Conflitos formais (formato §6 da regra)

### CONFLITO-01 — Stack tecnológica

```text
CONFLITO DETECTADO

Requisito:
RNF01 — back-end em Python, persistência em MySQL.
Ferramentas de apoio (DRS §7) — Python, MySQL, React/Vite (frontend).

Implementação atual:
Front-end React 18 + TypeScript + Vite; Supabase como plataforma de back-end;
PostgreSQL; Supabase Auth; regras de negócio em PL/pgSQL.

Impacto:
O DRS entregue academicamente descreve um sistema que não é o sistema construído.
Isso afeta a avaliação por rastreabilidade e qualquer documentação derivada
(diagramas de implantação, justificativa de escolhas tecnológicas).

Soluções possíveis:
A. Atualizar o DRS para reconhecer a mudança de stack, registrando a justificativa
   (a aplicação foi estruturada com essa arquitetura desde o início do desenvolvimento;
   Supabase entrega Auth + RLS + PostgreSQL sem back-end próprio, adequado ao escopo e prazo do projeto).
B. Migrar a implementação para Python + MySQL, conforme o DRS.
C. Manter ambos os documentos divergentes.

Solução recomendada:
A. A migração (B) descartaria a aplicação funcional inteira, perderia a RLS e o
   Supabase Auth, e não traz benefício acadêmico proporcional. A opção C é a pior:
   deixa a incoerência para o avaliador encontrar. A opção A é honesta, defensável
   e é prática comum documentar mudança de decisão arquitetural durante o projeto.

Aprovação necessária: SIM — a regra §5 proíbe resolver esta divergência
silenciosamente, em qualquer direção.
```

### CONFLITO-02 — Vocabulário de status

```text
CONFLITO DETECTADO

Requisito:
RF04 — status "pendente, atendida, enviada, entregue".
Comentário da migration 20250911155329 repete: "pendente, atendida, enviada,
entregue, cancelada".

Implementação atual:
O código usa "pendente", "aceita", "comprada", "enviada", "entregue", "cancelada"
(DonorRequestCard.tsx:82-96, DonorDashboard.tsx:39-43).
O termo "atendida" do DRS não existe no código; "aceita" e "comprada" não existem
no DRS. Não há CHECK constraint, então nada impede qualquer outro valor.

Impacto:
Bloqueia a implementação da máquina de estados (§9), do CHECK constraint (SEC-03)
e do tipo SolicitacaoStatus (ARQ-04) — as três dependem de fechar o vocabulário
antes. Também compromete o relatório de rastreabilidade RF04.

Soluções possíveis:
A. Adotar o vocabulário do código (6 estados, separando "aceita" de "comprada") e
   atualizar o RF04 do DRS. Modela melhor a realidade: aceitar e comprar são
   momentos distintos, e a RN03 depende dessa separação.
B. Adotar o vocabulário do DRS (renomear "aceita" para "atendida", eliminar
   "comprada"), exigindo migration de dados e ajuste no front-end.
C. Manter divergente.

Solução recomendada:
A. O modelo de 6 estados é mais fiel ao processo real descrito no diagrama de
   classes (AtendimentoDoacao tem dataAceite, comprovanteCompraUrl, dataEnvio e
   dataEntrega — quatro momentos, não três) e o DRS é o artefato mais barato de
   atualizar.

Aprovação necessária: SIM — define o modelo de dados e a máquina de estados.
```

### CONFLITO-03 — Definição de "perfil completo" (RN04)

```text
CONFLITO DETECTADO

Requisito:
RN04 — perfis incompletos não podem solicitar nem doar.
DRS §3.1 (consumidor): nome, data de nascimento, e-mail, endereço, telefone,
senha, renda, CPF.
DRS §3.2 (doador): nome, data de nascimento, e-mail, endereço, telefone, senha.

Implementação atual:
O cadastro (Auth.tsx) coleta apenas nome, e-mail, senha e tipo de usuário.
A tabela profiles tem telefone, endereco (JSONB), bio e avatar_url — todos
nullable e sem nenhuma tela para preenchê-los. Não existem colunas para
data de nascimento, CPF nem renda. Não há verificação de completude.

Impacto:
A RN04 é inaplicável hoje. Implementá-la exige decidir quais campos são
obrigatórios, e essa decisão tem consequência de privacidade: CPF e renda são
dados sensíveis cuja coleta precisa de finalidade justificada (§32, §33 e LGPD).

Soluções possíveis:
A. Definir "perfil completo" como o conjunto mínimo necessário à entrega física
   do livro: nome, telefone e endereço completo. Não coletar CPF nem renda.
B. Implementar integralmente o DRS, coletando CPF, renda e data de nascimento.
C. Adiar a RN04.

Solução recomendada:
A. Aplicando minimização de dados: o sistema não faz análise de crédito nem
   emite documento fiscal, então CPF e renda não têm finalidade operacional —
   coletá-los aumenta o risco sem benefício. Endereço e telefone, ao contrário,
   são indispensáveis para o doador enviar o livro. Se o CPF for exigência
   acadêmica do DRS, isso precisa ser uma decisão sua e documentada.

Aprovação necessária: SIM — a §45.E proíbe inventar a definição de perfil
completo, e a decisão tem implicação de privacidade.
```

---

## 10. Plano de correção priorizado

A ordem abaixo é por risco e por dependência, não por esforço.

**Fase 1 — Fechar os furos de autorização (nenhuma decisão de produto necessária)**

1. SEC-01: impedir auto-promoção a administrador. Migration nova.
2. SEC-02: restringir quais colunas cada ator pode alterar em `solicitacoes`.
3. SEC-04 + SEC-05: função `aceitar_solicitacao` atômica e com autorização no banco, substituindo o UPDATE cego.
4. BUG-02: verificar linhas afetadas antes de exibir sucesso.
5. SEC-06: decidir se admin terá poder real via policy, ou remover os controles de admin da interface até que tenha. Não deixar botão que não funciona.

**Fase 2 — Fechar o modelo de domínio (requer o CONFLITO-02 resolvido)**

6. SEC-03: `CHECK` constraint em `status` + tipo `SolicitacaoStatus` no TypeScript.
7. DOM-06: máquina de estados com transições válidas, no banco.
8. BUG-01, BUG-03, BUG-04: correções pontuais de interface.

**Fase 3 — Completar o fluxo (RF07 registro de compra → RF08 rastreio → RF05 confirmação → RF09 avaliação)**

9. Tela "Minhas Solicitações" do consumidor (RF04) — hoje é o maior buraco funcional: o consumidor cria a solicitação e nunca mais vê o que aconteceu com ela.
10. Registro de compra e de envio pelo doador.
11. Confirmação de recebimento (fecha a RN02) e avaliação mútua.
12. SEC-07: revisar a exposição de dados quando o fluxo de envio precisar do endereço.

**Fase 4 — Qualidade e conformidade**

13. RN04 (requer CONFLITO-03 resolvido), RN05, auditoria (§31), testes dos cenários da §34, `.env.example` e `.gitignore`.

---

## 11. O que esta auditoria não cobriu

- **Estado real do banco em produção.** Policies, funções e colunas podem ter sido alteradas pelo painel do Supabase sem migration. Todo o capítulo 4 assume que as migrations refletem a realidade — hipótese que o SEC-04 coloca em dúvida.
- **Configuração do Supabase Auth** (confirmação de e-mail obrigatória, política de senha, rate limiting, URLs de redirect). `supabase/config.toml` tem uma linha só, com o `project_id`; tudo isso está no painel.
- **Execução de `lint` e `build`** — sem `node_modules` neste ambiente.
- **Auditoria formal de acessibilidade** (contraste WCAG, navegação completa por teclado, leitor de tela) e teste em dispositivos reais.
- **Os 40+ componentes de `src/components/ui/`**, que são primitivos shadcn/ui gerados e não contêm lógica de negócio.
- **Verificação de que os problemas descritos são exploráveis na prática.** A análise é estática; nenhuma requisição foi enviada contra o ambiente real. Recomendo confirmar o SEC-01 manualmente antes de tratá-lo como resolvido depois da correção.
