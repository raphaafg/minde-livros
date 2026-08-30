# Planejamento — Fase 5 (UI/UX, motion e design system)

**Data:** 29/08/2026
**Status:** Bloco 5.0 concluído (29/08/2026) — decisões aprovadas
**Pré-requisito:** Fase 4 validada (Parte F, 29/08/2026)
**Diagnóstico:** [`AUDITORIA-UI-UX-FASE-5.md`](AUDITORIA-UI-UX-FASE-5.md)

---

## Objetivo

Tratar UI, UX, motion, loading, feedback, performance e acessibilidade como **um único sistema**.

Estética alvo: moderna, minimalista, premium, silenciosa visualmente — aplicando os **princípios**
do Apple HIG (clareza, hierarquia, profundidade, continuidade, feedback), sem copiar componentes.

Princípio condutor:

> **Menos elementos, melhor hierarquia, mais refinamento.**
> Se algo pode ser resolvido com tipografia, spacing ou hierarquia, resolver assim —
> antes de adicionar borda, sombra, cor ou efeito.

---

## Restrições

| Regra | Aplicação |
|---|---|
| Preservar lógica de negócio | Nenhuma RPC, RLS ou regra RN alterada |
| Não reescrever sem necessidade | shadcn/Radix mantidos; evolução via tokens e composição |
| Incremental | 9 blocos, cada um com lint/build verde |
| Sem dependência pesada de animação | Motion via CSS/Tailwind — `tailwindcss-animate` já instalado |
| Reaproveitar o que existe | `next-themes` já instalado; `skeleton.tsx` já existe |

---

## Decisões de produto já confirmadas

| Tema | Decisão |
|---|---|
| Tom visual | Moderno, minimalista, premium, Apple-like |
| Escopo | Todas as páginas |
| Hero Home | Imagem gerada por IA — pessoas + livros, minimalista |
| Emojis | Manter |
| Stats Home | Dados reais (total solicitações, consumidores, doadores) |
| Modo escuro | Sim, padrão = `prefers-color-scheme` |
| Animações | Sutis |
| Navegação | Por papel (visitante / consumidor / doador / admin) |
| Auth | Form central minimalista |
| Cards solicitação | Layout vertical mantido; refinamento tipográfico |
| Tipografia | Inter + stack SF Pro nativo |

---

## Decisões aprovadas (29/08/2026)

| # | Tema | Decisão |
|---|---|---|
| D1 | Fonte Inter | **Self-hosted** via `@fontsource-variable/inter` — sem request externo, sem render-block, coerente com LGPD |
| D2 | Ordem dos blocos | **Conciliada** — foundation → components → shell → **Home (5.3)** → resto |
| D3 | Toast | Consolidar em **Sonner**; migrar os ~15 usos de `use-toast` (Bloco 5.4) |
| D4 | Variantes de botão | Reduzir para 4, mantendo `hero`/`donate`/`request` como **aliases** — migração gradual |
| D5 | Commits | **Um commit por bloco** |

---

## Motion system (especificação)

Derivado do briefing + Apple HIG. Registrado como tokens em `index.css`.

### Durations

| Categoria | Token | Valor |
|---|---|---|
| Microinteração | `--duration-micro` | 120ms |
| Hover / press | `--duration-fast` | 160ms |
| Dropdown / tooltip / popover | `--duration-medium` | 200ms |
| Modal / drawer / sheet | `--duration-slow` | 280ms |
| Transição de página / seção | `--duration-page` | 400ms |

### Easings

| Uso | Token | Curva |
|---|---|---|
| Entrada (desacelera) | `--ease-out` | `cubic-bezier(0.16, 1, 0.3, 1)` |
| Saída (acelera, mais rápida) | `--ease-in` | `cubic-bezier(0.4, 0, 1, 1)` |
| Transformação padrão | `--ease-inout` | `cubic-bezier(0.4, 0, 0.2, 1)` |
| Físico (uso restrito) | `--ease-spring` | `cubic-bezier(0.34, 1.4, 0.64, 1)` |

### Regras

- Entrada: `opacity 0→1` + `translateY 6px→0`. Nada "voando pela tela".
- Saída: ~70% da duração da entrada.
- Animar apenas `transform` e `opacity`. Nunca `width`/`height`/`top`/`left`.
- Press: `scale(0.98)` em `--duration-micro`.
- Hover: **uma** propriedade por vez (background **ou** translateY **ou** border) — não empilhar.
- `prefers-reduced-motion: reduce` → durations ≈ 0, mantendo mudanças de estado instantâneas.

---

## Blocos de entrega

### Bloco 5.0 — Foundation: tokens ✅ concluído (29/08/2026)

**Entrega:** base sobre a qual todo o resto é construído.

1. Tipografia: Inter + stack `-apple-system` / SF Pro; remover `@import` de Poppins
2. Escala tipográfica com `letter-spacing` negativo em headings (−0.01em a −0.03em)
3. Pesos: 400 conteúdo · 500 labels/ações · 600 títulos · 700 excepcional
4. Cores: paleta refinada + **dark mode com identidade da marca** (corrige C1)
5. Semânticos: `success`, `warning`, `info` além de `destructive`
6. Spacing: escala 4/8/12/16/20/24/32/40/48/64
7. Radius: input/button 10px · card 14px · modal 20px
8. Sombras quase imperceptíveis (substitui as azuis de 25–40% de opacidade)
9. Motion tokens (tabela acima) + `prefers-reduced-motion` global
10. Blur e z-index tokenizados
11. **Corrige C2** — remove o `transition-smooth` no-op

**Arquivos:** `src/index.css`, `tailwind.config.ts`, `src/main.tsx`, `src/components/ui/button.tsx`,
`src/pages/Solicitar.tsx`, `src/components/DonorDashboard.tsx`

#### Achado adicional durante a implementação — semântica de `--accent`

No shadcn/ui, `--accent` é a **superfície neutra de hover/seleção**, consumida por
`button` (ghost/outline), `select`, `dropdown-menu`, `command`, `calendar`, `menubar`,
`context-menu`, `navigation-menu` e `toggle` — **61 usos em 10 componentes**.

O projeto havia sobrescrito esse token com o amarelo da marca (`44 100% 70%`). Consequência:
todo hover de item de dropdown, select, calendário e botão ghost ficava **amarelo**.

Correção aplicada:

- `--accent` voltou ao papel neutro → corrige os 61 usos de uma vez
- o amarelo da marca passou para `--highlight` / `--highlight-foreground`
- os 7 usos que queriam de fato o amarelo foram migrados para `highlight`
  (variante `hero` do botão, `Solicitar.tsx` ×5, `DonorDashboard.tsx` ×1)

Sem mudança visual intencional nesses 7 pontos — é renomeação de token. O refinamento
semântico (ex.: "Concluídas" deveria usar `success`, não amarelo) fica para os Blocos 5.6/5.7.

#### Contraste verificado

| Par | Razão | WCAG |
|---|---|---|
| `primary` + branco (claro) | ≈5,1:1 | AA ✓ |
| `secondary` + branco (claro) | ≈4,6:1 | AA ✓ |
| `primary` + texto escuro (escuro) | ≈6,5:1 | AA ✓ |

No tema escuro o texto do botão primário **inverte para escuro**: branco sobre azul claro
ficaria em ≈2,6:1. A marca continua azul nos dois temas.

#### Correções de bug incluídas

- **C2** — removido o `transition-smooth` morto e o mapeamento inválido em `tailwind.config.ts`
- **`--input`** valia `0 0% 96%` mas é usado como **cor de borda** dos campos (`border-input`),
  deixando os inputs praticamente sem borda; agora `220 14% 87%`
- `--hero-gradient` foi preservado e retonalizado — 6 páginas dependem de `bg-hero-gradient`
  e perderiam o fundo, tornando o texto branco invisível

**Validação:** `npm run lint` 0 erros (11 warnings pré-existentes) · `npm run build` ✓ ·
HMR sem erros · Inter resolvida como `Inter Variable` no CSS gerado (subset latin ≈48 kB,
carregado por `unicode-range`)

**Risco:** baixo — mudança de tokens, sem alterar lógica

---

### Bloco 5.1 — Base components ✅ concluído (29/08/2026)

1. `Button` — hierarquia documentada (`default → outline → ghost → link`, com `destructive`
   ortogonal e `secondary` como segunda cor de marca); `active:scale-[0.98]` no press;
   transição restrita a cor/opacidade/transform
2. `Input` / `Textarea` / `SelectTrigger` — estilo compartilhado em `src/lib/field-styles.ts`,
   cobrindo idle, hover, focus, filled, disabled e error (via `aria-invalid`)
3. `Card` — `rounded-xl`, borda sutil, `shadow-xs`; `CardTitle` de 24px → 18px
4. `Badge` — variantes semânticas (`success`/`warning`/`info`/`muted`), peso 600 → 500
5. `Skeleton` — pulso próprio (1 → 0.6) mais suave que o `animate-pulse` padrão
6. `STATUS_COLORS` migrado para tokens
7. **Novos:** `Spinner`, `EmptyState`, `ErrorState` (com retry), `StatCard`
8. Motion dos overlays normalizado

#### `isLoading` sem layout shift — corrige C4

O rótulo permanece no fluxo (apenas invisível) e o spinner é sobreposto em `absolute`,
então a caixa do botão não muda de tamanho. Aplicado nos 8 pontos identificados na auditoria:

`Auth.tsx` ×2 · `Perfil.tsx` ×2 (submit e "Buscar CEP", que antes encolhia) ·
`DonorRequestCard.tsx` ×3 · `RatingForm.tsx` · `BookRequestModal.tsx`

Quando a prop não é passada, o DOM do botão continua idêntico ao anterior — nenhum
dos outros botões muda de estrutura.

Falta apenas o botão de busca de `Solicitar.tsx`, que será tratado no Bloco 5.5 junto
com a conversão para `<form onSubmit>`.

#### Motion dos overlays

| Antes | Depois |
|---|---|
| Backdrop `bg-black/80` | `bg-overlay/50` + `backdrop-blur-subtle`, com token por tema |
| Dialog 200ms nos dois sentidos | 280ms entrada / 200ms saída, com `ease-enter` e `ease-exit` |
| Sheet 500ms abrindo, 300ms fechando | 280ms / 200ms |
| `zoom-in-95` (salto de 5%) | `zoom-in-[0.98]` + `slide-in-from-top-1` |
| Modais `sm:rounded-lg` | `rounded-2xl` (20px) |

Verificado no `tailwindcss-animate` que `duration-*` e `ease-*` alimentam
`animationDuration`/`animationTimingFunction`, então os tokens valem também para `animate-in`.

#### Ajuste no `prefers-reduced-motion`

A regra global do Bloco 5.0 zerava a duração de **todas** as animações, o que faria o
spinner piscar em vez de girar. Indicadores de progresso agora são exceção e continuam
girando, apenas mais devagar — reduzir movimento não pode custar a informação de que
a operação está em andamento. Skeletons, ao contrário, param estáticos (comportamento correto).

#### Componentes adiados

`PageHeader` e `Section` **não** foram criados. Sem conhecer a forma real de uso nas páginas,
seriam abstração especulativa. Ficam para o Bloco 5.7, onde o padrão real aparece.

**Arquivos:** `src/components/ui/{button,spinner,input,textarea,select,card,badge,skeleton,dialog,alert-dialog,sheet,popover,dropdown-menu,tooltip}.tsx`,
`src/components/common/{EmptyState,ErrorState,StatCard}.tsx`, `src/lib/field-styles.ts`,
`src/types/solicitacao.ts`, `src/components/RequestStatusBadge.tsx` + 5 arquivos de chamada

**Validação:** `tsc --noEmit` ✓ · `lint` 0 erros (11 warnings pré-existentes) · `build` ✓ · HMR limpo

---

### Bloco 5.2 — Shell e navegação ✅ concluído (29/08/2026)

#### Tema

`ThemeProvider` do `next-themes` (já instalado, antes usado só pelo Sonner) montado em
`App.tsx` com `defaultTheme="system"` e `enableSystem`. Até aqui a classe `.dark` **nunca**
era aplicada — o tema escuro do Bloco 5.0 existia mas era inalcançável.

`disableTransitionOnChange` evita que todos os elementos animem juntos na troca: a mudança
deve ser instantânea, não uma onda percorrendo a tela.

`ThemeToggle` oferece Claro / Escuro / Sistema. No primeiro render o tema resolvido ainda
é desconhecido, então o componente reserva a caixa de 36px para o header não deslocar.

Efeito colateral positivo: o Sonner já lia `useTheme()` e passa a acompanhar o tema sozinho.

#### Navegação por papel

Os 8 itens apareciam para todo mundo — um doador via "Minhas Solicitações", um visitante
via áreas que exigem login. Agora:

| Papel | Itens na barra |
|---|---|
| Visitante | Home · Como Funciona · Solicitar Livro · Doar Livro · Contato |
| Consumidor | Home · Como Funciona · Solicitar Livro · Minhas Solicitações · Contato |
| Doador | Home · Como Funciona · Doar Livro · Contato |

"Meu Perfil", "Administração" e "Sair" saíram da barra para um menu de conta.
Enquanto o perfil carrega, só os itens independentes de papel são exibidos.

#### Acessibilidade

- Menu mobile virou `Sheet` (Radix Dialog): ganha focus trap, fechamento por ESC e clique
  fora — a `div` anterior não tinha nenhum desses comportamentos
- `aria-label` no botão do menu e no toggle de tema (corrige A6 parcialmente)
- `aria-label` nos links sociais do rodapé (corrige A7)
- `aria-current="page"` no item ativo
- `aria-label` nas duas `<nav>`

#### Refinamentos

- Material translúcido real: `bg-background/72` + `backdrop-blur-panel`. Antes era
  `bg-background/95` com `backdrop-blur-sm`, opaco demais para o blur aparecer
- `z-header` (40) em vez de `z-50`, que empatava com o overlay dos diálogos
- Estado ativo por peso tipográfico e cor de texto, não por cor de marca
- Logo: removido o ícone `BookOpen`, que duplicava o emoji 📚 ao lado do wordmark
- Rodapé: hovers `hover:text-green-500`/`pink-500`/`blue-500` (paleta bruta, sem adaptação
  ao tema) trocados por `hover:text-foreground`; ano do copyright deixou de ser fixo em 2024

#### Correções de contraste expostas pelo tema escuro

Ativar o tema escuro tornou visíveis tons `-600` que ficariam ilegíveis sobre fundo escuro:

- `ConsumerDashboard.tsx` — `text-yellow-600` → `text-warning`, `text-green-600` → `text-success`
- `Perfil.tsx` — alerta de perfil completo e confirmação do CEP → tokens `success`

Casos remanescentes (`Contato.tsx`, `RatingForm.tsx`) usam tons `-400`/`-500` que funcionam
nos dois temas; ficam para o Bloco 5.7.

**Arquivos:** `App.tsx`, `Header.tsx`, `Footer.tsx`, `ThemeToggle.tsx` (novo),
`ConsumerDashboard.tsx`, `Perfil.tsx`

**Validação:** `tsc --noEmit` ✓ · `lint` 0 erros · `build` ✓ (bundle +29 kB por Sheet e
DropdownMenu no header; code splitting no Bloco 5.8)

---

### Bloco 5.3 — Home ✅ concluído (29/08/2026) · migration aplicada no Supabase

#### Estatísticas reais — corrige dado inventado

A Home exibia **números fabricados**: "1.2K+ pedidos atendidos", "850+ doadores ativos",
"2.5K+ livros entregues". Eram literais no JSX, sem qualquer origem.

Substituídos pela RPC `obter_estatisticas_publicas()`, que devolve apenas contagens
agregadas e é acessível sem autenticação (a Home é a porta de entrada de visitantes).
`security definer` é necessário porque um visitante anônimo não tem, via RLS, leitura
sobre `solicitacoes` nem `profiles`. Nenhuma linha, identificador ou dado pessoal é exposto.

Três estados tratados:

| Estado | Comportamento |
|---|---|
| Carregando | Skeletons na caixa exata dos números — sem layout shift |
| Tudo zero | Convite ("a comunidade está começando") em vez de três zeros, que comunicariam abandono |
| Erro | Seção de números omitida. Numa landing, um bloco de erro pesa mais que a ausência do dado; o restante da página segue íntegro |

Usa `useQuery` do TanStack Query, que já era dependência e estava subutilizado.

#### Imagem do hero

Gerada por IA: duas pessoas, entrega de livros, ilustração editorial plana na paleta do
projeto, com espaço negativo à esquerda para o texto.

| | Antes | Depois |
|---|---|---|
| Arquivo | `workflow-diagram.jpg` | `hero-doacao.webp` |
| Peso | 1.805 kB | **47 kB** |

Servida com `width`/`height` explícitos (elimina CLS), `loading="eager"` e
`fetchPriority="high"` por estar acima da dobra. O JPG antigo foi removido do repositório.

#### Redesenho

- Hero deixou de ser faixa azul saturada com texto branco e passou a apoiar-se em
  tipografia e espaço. **As demais páginas ainda usam `bg-hero-gradient`** — a
  inconsistência é temporária e se resolve no Bloco 5.7
- O `h1` era "MINDÊ LIVROS", gastando a maior peça tipográfica da página com o nome que
  já está no header. Passou a enunciar a proposta: *"Livros que chegam a quem precisa"*
- Dois CTAs em pé de igualdade (`request` e `donate`, ambos preenchidos) viraram
  primário preenchido + secundário contornado
- Os três passos perderam os `Card`: numeração, regra superior e espaço já separam.
  A borda em volta de cada bloco era ruído
- `Reveal` (novo) revela seções ao entrar na viewport — 6px, uma vez só, sem repetir

> **Nota de copy:** os textos do hero e dos passos foram reescritos para criar hierarquia.
> É mudança de conteúdo, não só de estilo — revise e ajuste o que não estiver no tom.

#### Migration

`20260829200000_fase5_estatisticas_publicas.sql` foi aplicada manualmente no Supabase
remoto em 29/08/2026. A seção de números da Home passou a exibir dados reais.

O caminho de falha continua valendo como rede de segurança: se a RPC ficar
indisponível, `isError` assume e a seção some em silêncio, sem quebrar a Home.

**Arquivos:** `Index.tsx`, `src/services/stats.ts`, `src/components/common/Reveal.tsx`,
`src/assets/hero-doacao.webp`, `src/integrations/supabase/types.ts`, migration

**Validação:** `tsc --noEmit` ✓ · `lint` 0 erros · `build` ✓ · assets da Home: 1.805 kB → 47 kB

---

### Bloco 5.4 — Feedback states ✅ concluído (29/08/2026)

**Toast unificado no Sonner (D3).** `use-toast` virou um adaptador fino sobre a API
do Sonner, preservando a assinatura `toast({ title, description, variant })` — os ~15
chamadores não mudaram. Variantes `success` / `warning` / `info` passaram a existir de
verdade; erros ficam 8s na tela, o resto 4s. `ui/toast.tsx` e `ui/toaster.tsx` foram
removidos e o `<Toaster />` duplicado saiu do `App.tsx`: havia dois sistemas de
notificação montados ao mesmo tempo.

**Novo módulo `components/common/skeletons.tsx`.** Cada esqueleto espelha a estrutura
que substitui — `StatsRowSkeleton`, `RequestCardSkeleton`, `RequestGridSkeleton`
(2 ou 3 colunas), `BookResultsSkeleton`, `ListRowsSkeleton`, `FormFieldsSkeleton`.
Todos embrulhados em `role="status"` + rótulo `sr-only`, para que a espera também
seja audível.

**Os 4 loaders full-screen morreram.** `MinhasSolicitacoes`, `Perfil`, `Admin` e
`Solicitar` agora renderizam o shell (header, hero, títulos) de imediato e só a
região de dados carrega — o carregamento progressivo pedido no item 3.

**Erros ganharam saída.** `ErrorState` com retry em `MinhasSolicitacoes`, `Doar`,
`DonorRequestsList`, `AdminUsersPanel`, `AdminAuditPanel` e na busca de `Solicitar`.
Nos dois dashboards de métricas a falha degrada para `—` em vez de zeros falsos: são
resumos secundários e a lista logo abaixo já oferece o retry, não faz sentido dois
alertas para a mesma queda de rede.

**Dois bugs de estado corrigidos.** `MinhasSolicitacoes` dizia "você ainda não fez
nenhuma solicitação" quando a consulta falhava — afirmação falsa sobre os dados do
usuário. `Doar` mandava o erro para o console e caía no ramo "seu cadastro é de
consumidor", bloqueando doador legítimo por falha de rede.

**Efeito colateral positivo:** `DonorDashboard` fazia `select('*')` só para contar
linhas, trazendo endereço e dados pessoais do consumidor sem uso. Passou a pedir
apenas `status` (minimização de dados, LGPD).

Recarregamentos disparados por ação do usuário usam `{ silent: true }`: a lista já
está na tela e trocá-la por esqueletos seria um retrocesso de percepção.

Também consolidados aqui, por estarem no mesmo caminho de código: `ConsumerDashboard`
e `DonorDashboard` passaram a usar `StatCard` (fim de duas grades de métrica
duplicadas), a busca de `Solicitar` virou `<form role="search">` com `<label>`
(antecipa A1/A2 do Bloco 5.5, evitando reabrir o arquivo), e três `Alert` com
`border-amber-500` hardcoded passaram ao token `warning`.

**Pendente para 5.5:** optimistic UI em bloquear/desbloquear conta (item 7) — depende
da revisão de formulários e ficou fora daqui para não misturar mutação com feedback.

**Validação:** `tsc --noEmit` ✓ · `lint` 0 erros (11 warnings pré-existentes) · `build` ✓

---

### Bloco 5.5 — Formulários ✅ concluído (29/08/2026)

A busca de `Solicitar` já tinha virado `<form>` no 5.4. Este bloco fecha o restante.

**A3 — Contato.** O `<form>` não tinha `onSubmit`: o botão era submit implícito que recarregava a página e descartava o texto. Agora valida no cliente (nome, e-mail, mensagem) e abre `mailto:` com o corpo montado. Não inventamos um backend de contato — o aviso no rodapé do form deixa isso explícito.

**A4/A5 — labels.** `RadioGroup` de tipo de usuário em `Auth` passou a ter `aria-labelledby`. Estado no `Perfil` ganhou `htmlFor` + `id` no trigger. Busca admin ganhou `<label className="sr-only">`.

**A8 — RatingForm.** `focus:` trocado por `focus-visible:` (o anel não aparece no clique). Estrelas usam o token `highlight` em vez de `yellow-400`. O envio é `type="submit"` de um `<form>` real.

**Erros sem salto.** `FieldMessage` reserva `min-h-5`. `Perfil` e `Contato` aplicam; o form de envio do doador passou a mostrar a validação inline em vez de só toast.

**Auth.** Login e cadastro tinham o mesmo `isLoading`: submeter um recarregava o spinner do outro. Cada aba tem o próprio estado.

`BookRequestModal` e o registro de envio viraram `<form onSubmit>`. Enter envia; o botão Cancelar é `type="button"` para não competir.

Optimistic UI de bloquear conta **não** entrou: é mutação administrativa com auditoria, e responder “já bloqueado” antes do banco confirmar mente sobre um ato irreversível. Continua no 5.9 se fizer sentido.

**Validação:** `tsc --noEmit` ✓ · `lint` 0 erros · `build` ✓

---

### Bloco 5.6 — Cards e listas ✅ concluído (29/08/2026)

**Capa estável.** `BookCover` reserva 80×112 (lista) ou 64×96 (busca, ~2:3). Sem URL a caixa continua lá — a grade não dança. `loading="lazy"` + `width`/`height` no `<img>`.

**Hierarquia.** Título do card é `text-base`/`tracking-tight`; autor e ISBN são muted, sem ícone duplicando a capa. Justificativa perdeu o rótulo “Justificativa:” — o texto já se explica. Badges de editora na busca viraram uma linha de metadados.

**Hover.** `interactiveCardClassName`: 1px e `shadow-sm`. O `hover:shadow-md` da busca era o salto que a auditoria apontou.

**Stagger.** `StaggerItem` atrasa 40ms por item e para no oitavo. Animação `fade-in-up-list` (200ms). Com reduced motion a duração global já é 1ms.

**Admin.** Tabs aninhadas Todas/Ativas viraram dois botões no mesmo nível. Filtros `w-full sm:w-44` no lugar de `min-w` fixo. Métricas usam `StatCard`. Empty da lista de solicitações saiu de baixo das abas (aparecia também em Usuários) e foi para o recorte vazio.

**Validação:** `tsc --noEmit` ✓ · `lint` 0 erros · `build` ✓

---

### Bloco 5.7 — Páginas restantes ✅ concluído (29/08/2026)

**Heros unificados.** As 6 páginas internas ainda usavam `bg-hero-gradient` (faixa azul, texto branco, ícone 64px). Agora usam `PageHeader`: mesmo ritmo da Home — título `semibold`/`tracking-tight`, subtítulo muted, `pt-28` sob o header fixo. O token `--hero-gradient` saiu do CSS.

**Hierarquia por página.** `Solicitar` perdeu o card amarelo de “importante saber” (o limite mensal cabe numa linha). `ComoFunciona` e o marketing de `Doar` passaram ao padrão da Home: numeração, regra superior, sem card nem `hover:shadow-lg`. Doador autenticado não vê o marketing — a lista é o conteúdo. Contato: ícones no tom muted, sem cor por canal.

**Headings e grids.** Headings internos `text-3xl sm:text-4xl`. 404: `text-5xl sm:text-7xl`, com Header/Footer. Métricas `grid-cols-2 lg:grid-cols-4`; `StatCard` com padding e número menores no telefone.

**Validação:** `eslint` 0 erros (1 warning pré-existente em MinhasSolicitacoes) · `build` ✓ (bundle 746 kB / gzip 220 kB)

---

### Bloco 5.8 — Performance ✅ concluído (29/08/2026)

**Rotas lazy.** A Home (`Index`) permanece eager — é o LCP. As outras 9 rotas usam `React.lazy` + `Suspense`. O fallback (`RouteFallback`) mantém o header e um esqueleto de `PageHeader`, para a barra não piscar. Auth tem fallback próprio: aquela tela não tem header.

**Admin por aba.** `AdminUsersPanel` e `AdminAuditPanel` só baixam quando a aba abre. A lista de solicitações, que é o recorte padrão, não paga esses chunks.

**Imagens.** Hero da Home já estava em WebP 47 kB com `eager` + dimensões (5.3). A última `<img>` solta era a capa do `BookRequestModal` — passou a `BookCover` (`lazy` + caixa reservada). Não restam `<img>` sem dimensões.

**Bundle.** Chunk principal 746 kB → 348 kB (gzip 220 → 103). React/router em chunk próprio (162 kB / gzip 53). Páginas internas 3–12 kB; Perfil 87 kB (form + Select). Aviso de 500 kB do Vite saiu.

`recharts` continua só em `ui/chart.tsx`, que ninguém importa — não entra no bundle. Não removemos o arquivo: é primitva shadcn para se algum gráfico aparecer.

**Validação:** `eslint` 0 erros · `build` ✓ (sem aviso de chunk >500 kB)

---

### Bloco 5.9 — Polish 1% ✅ concluído (29/08/2026)

Segunda passagem, sem redesenho.

**Teclado.** `SkipToContent` é o primeiro foco (“Ir para o conteúdo” → `main#conteudo`). `ScrollToTop` no caminho da rota, com `behavior: auto` — não compete com reduced motion. `main` tem `scroll-margin-top` para não ficar sob o header fixo.

**Auth.** Wordmark igual ao header (emoji + semibold). ThemeToggle no canto: aquela tela não tem barra. Link “voltar” no tom muted, não primary saturado.

**Foco e console.** X de dialog/sheet: `focus-visible` e rótulo “Fechar”. 404 e o modal de solicitação não escrevem mais no console.

Optimistic UI de bloquear conta **continua de fora** — a decisão do 5.5 vale.

**Documentação:** [`FASE-5-CORRECOES.md`](FASE-5-CORRECOES.md), [`../testing/NARRATIVA-VALIDACAO-FASE-5-PARTE-G.md`](../testing/NARRATIVA-VALIDACAO-FASE-5-PARTE-G.md).

**Validação:** `eslint` 0 erros (11 warnings pré-existentes) · `build` ✓ (chunk Home 348 kB / gzip 103)

---

## Checklist por bloco

Ao final de **cada** bloco:

1. Revisão visual
2. Busca por inconsistências com blocos anteriores
3. Estados loading / error / empty
4. Responsividade (mobile / tablet / desktop / large)
5. Navegação por teclado
6. `prefers-reduced-motion`
7. Console sem erros
8. Layout shift
9. Revisão das animações
10. Simplificar o que ficou visualmente excessivo
11. `npm run lint` + `npm run build`

---

## RPC pública para stats da Home

```json
{ "total_solicitacoes": 42, "total_consumidores": 18, "total_doadores": 12 }
```

- `SECURITY DEFINER`, `stable`, **sem** exigir admin
- Apenas agregados — nenhum dado pessoal
- Não reutiliza `obter_estatisticas_admin()` (que exige `is_admin`)
- Migration própria no Bloco 5.3

---

## Critério "Fase 5 concluída"

- [x] Tokens completos (typography, color, spacing, radius, motion, blur, z-index)
- [x] Dark mode com identidade da marca, padrão = sistema
- [x] Hierarquia de botões consistente, loading sem layout shift
- [x] Skeletons no lugar dos loaders full-screen
- [x] `EmptyState` / `ErrorState` reutilizáveis, com retry
- [x] Toast unificado
- [x] Motion system aplicado, respeitando `prefers-reduced-motion`
- [x] A1–A9 corrigidos
- [x] Headings e grids responsivos
- [x] Rotas com lazy loading; hero otimizado
- [x] Home com stats reais
- [x] `npm run lint` + `build` verdes
- [x] Parte G documentada

---

## Rastreabilidade

| Requisito | Fase 5 |
|---|---|
| RNF02 — responsivo e acessível | Objetivo principal |
| RF10 (extensão) | Stats públicas na Home |
| UX-01, UX-03 | Corrigidos nos Blocos 5.5 e 5.4 |
| NEW RF-UI | Design system consolidado |
