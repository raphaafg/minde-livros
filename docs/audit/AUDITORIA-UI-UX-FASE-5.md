# Auditoria UI/UX — Fase 5

**Data:** 29/08/2026
**Escopo:** `src/` completo (páginas, componentes, tokens, configuração de build)
**Objetivo:** diagnóstico prévio à evolução para estética moderna/minimalista com princípios Apple HIG

> Este documento é **diagnóstico**, não implementação. O plano de migração está em
> [`PLANEJAMENTO-FASE-5-UI-UX.md`](PLANEJAMENTO-FASE-5-UI-UX.md).

---

## 1. Stack identificada

| Camada | Tecnologia | Observação |
|---|---|---|
| Framework | React 18 + Vite 5 + TypeScript | SWC plugin |
| Estilos | Tailwind CSS 3.4 | `darkMode: ["class"]` |
| Componentes | shadcn/ui sobre Radix UI | 47 primitivas em `src/components/ui/` |
| Animação | `tailwindcss-animate` | **Nenhuma** lib JS de animação instalada |
| Tema | `next-themes` **já instalado** | Usado apenas pelo Sonner; **sem provider** |
| Ícones | `lucide-react` | Consistente |
| Dados | TanStack Query instalado | Pouco usado — fetch manual em `useEffect` |
| Gráficos | `recharts` | Não usado fora de `ui/chart.tsx` |

**Conclusão de dependências:** dark mode e motion são viáveis **sem instalar nada novo**.
Única adição potencialmente justificável: fonte Inter self-hosted (ver §9).

---

## 2. Problemas críticos

### C1 — Dark mode inexistente e com identidade invertida

Os tokens `.dark` em `src/index.css` (L71–107) são o **slate padrão do shadcn**, não a marca:

```text
:root  --primary: 214 71% 58%   (azul MINDÊ)
.dark  --primary: 210 40% 98%   (quase branco)
```

No tema escuro o botão primário viraria **branco com texto escuro** — perde a identidade.
Além disso, **não existe `ThemeProvider`** em `App.tsx`, nem toggle. A classe `.dark` nunca é aplicada.

**Impacto:** o dark mode aprovado na Fase 5 exige reescrita completa da paleta escura, não apenas um toggle.

---

### C2 — `transition-smooth` é uma classe inexistente (no-op)

`tailwind.config.ts` L72–74 registra:

```ts
transitionTimingFunction: { 'smooth': 'var(--transition-smooth)' }
```

Isso gera a utilitária `ease-smooth`. Porém os componentes usam **`transition-smooth`**
(`button.tsx` L12, L18–20; usada em 5 variantes) — que mapearia para `transitionProperty`, **não definido**.

Resultado: `transition-smooth` **não produz CSS algum**. As transições que existem hoje vêm de
`transition-colors` no cva base.

Agravante: o valor do token é `all 0.3s cubic-bezier(...)` — um shorthand completo colocado onde se espera
apenas a curva. Mesmo `ease-smooth` geraria CSS inválido.

---

### C3 — Zero skeletons, 4 loaders full-screen

`src/components/ui/skeleton.tsx` existe e **nunca é usado** fora do sidebar shadcn (que não é importado).

Loaders que bloqueiam a viewport inteira:

| Arquivo | Linhas |
|---|---|
| `src/pages/Solicitar.tsx` | 60–65 |
| `src/pages/MinhasSolicitacoes.tsx` | 74–79 |
| `src/pages/Perfil.tsx` | 140–145 |
| `src/pages/Admin.tsx` | 143–148 |

Mais 4 loaders só-texto (`"Carregando..."`) em `Doar.tsx` L114, `ConsumerDashboard.tsx` L46,
`DonorDashboard.tsx` L88, `DonorRequestsList.tsx` L77.

**Impacto:** a aplicação parece lenta mesmo quando é rápida — o oposto do objetivo.

---

### C4 — Layout shift em 7 botões

Botões que trocam o texto durante o loading, alterando a largura:

| Arquivo | Linha | Transição |
|---|---|---|
| `Auth.tsx` | 151 | "Entrar" → "Entrando..." |
| `Auth.tsx` | 243 | "Criar Conta" → "Cadastrando..." |
| `Perfil.tsx` | 331 | "Salvar perfil" → "Salvando..." |
| `DonorRequestCard.tsx` | 362 | "Aceitar Doação" → "Aceitando..." |
| `DonorRequestCard.tsx` | 371 | "Registrar compra" → "Registrando..." |
| `DonorRequestCard.tsx` | 440 | "Registrar envio" → "Registrando..." |
| `RatingForm.tsx` | 84 | "Enviar avaliação" → "Enviando..." |

Caso inverso em `Perfil.tsx` L227: "Buscar CEP" some e vira só spinner — encolhe o botão.

---

### C5 — Erros só viram toast; zero UI de retry

**15 locais** tratam falha apenas com toast e deixam a tela vazia. Dois casos piores:

- `Doar.tsx` L38–39 — apenas `console.error`, **sem nenhum feedback ao usuário**
- `MinhasSolicitacoes.tsx` L53–58 — erro → lista fica `[]` → renderiza o empty state
  *"Você ainda não fez nenhuma solicitação"*. **Mensagem factualmente errada** quando foi falha de rede.

Não existe UI de "Tentar novamente" em nenhum lugar do projeto.

---

### C6 — Performance: imagem hero de 1,8 MB e bundle único

Saída do último `npm run build`:

```text
dist/assets/workflow-diagram-BnoTZNH9.jpg   1.805,37 kB
dist/assets/index-CDBPnjnE.js                 714,21 kB │ gzip: 210,72 kB
```

- A imagem hero é um **JPG de 1,8 MB** carregado no primeiro paint da Home
- Todas as 10 rotas em `App.tsx` são importadas **eagerly** — sem `React.lazy`/code splitting
- Nenhuma `<img>` tem `loading="lazy"` nem `width`/`height` (5 ocorrências)
- Fonte Poppins via `@import` no CSS — request render-blocking em cascata

---

## 3. Sistema de design — inconsistências

### Tokens ausentes

Existem hoje apenas: cores, `--radius`, 2 sombras, 1 transição.

**Faltam:** escala de spacing, durations, easings, blur, z-index, elevações, e semânticos
`success` / `warning` / `info`.

### Sombras anti-Apple

```css
--shadow-soft:  0 4px 20px -4px hsl(214 71% 58% / 0.25);
--shadow-hover: 0 8px 30px -6px hsl(214 71% 58% / 0.4);
```

São **azuis e fortes** (25% e 40% de opacidade). O alvo é profundidade quase imperceptível.

### Radius único

`--radius: 0.5rem` (8px) para tudo. O alvo pedido diferencia inputs/buttons (10–12px),
cards (14–18px) e modais (18–24px).

### Cores de status fora do sistema

`src/types/solicitacao.ts` L21–28 usa a paleta bruta do Tailwind:

```ts
pendente: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20"
```

Não são tokens → **não se adaptam ao dark mode** e não seguem a identidade.

### Variantes de botão redundantes

`button.tsx` define `hero`, `donate`, `request` além das 6 padrão. Analisando:

- `request` ≡ `default` + `font-medium`
- `donate` ≡ `secondary` + `font-medium`
- `hero` = `bg-accent` (amarelo #FFD166)

São 9 variantes onde a hierarquia pedida tem 4 (primary/secondary/ghost/destructive).
Isso cria competição visual — há telas com `hero` + `donate` + `request` simultâneos.

### Sistema de feedback duplicado

`App.tsx` monta **dois** toasters ao mesmo tempo: `<Toaster />` (shadcn/Radix) e `<Sonner />`.
Componentes usam ora um, ora outro (`BookRequestModal.tsx` usa Sonner; o resto usa `use-toast`).

---

## 4. Acessibilidade

| # | Problema | Locais |
|---|---|---|
| A1 | `onKeyPress` depreciado | `Solicitar.tsx` L150 |
| A2 | Busca/submit fora de `<form onSubmit>` | `Solicitar.tsx` L145; `BookRequestModal.tsx` L142; `RatingForm.tsx` L57; `DonorRequestCard.tsx` L376 |
| A3 | `<form>` sem `onSubmit` + botão submit implícito | `Contato.tsx` L64–88 |
| A4 | Input sem label nem `aria-label` | `Solicitar.tsx` L146; `Admin.tsx` L234 |
| A5 | `<Label>` sem `htmlFor` | `Perfil.tsx` L299 (Estado); `Auth.tsx` L191 (Tipo de usuário) |
| A6 | Botão só-ícone sem `aria-label` | `Header.tsx` L96 (menu mobile); `Solicitar.tsx` L152; `AdminUsersPanel.tsx` L131 |
| A7 | Link social sem `aria-label` (só `title`) | `Footer.tsx` L75–84 |
| A8 | `focus:` em vez de `focus-visible:` | `RatingForm.tsx` L40 |
| A9 | `prefers-reduced-motion` não tratado | Global — nenhuma ocorrência no projeto |

**Positivo:** nenhum `<div onClick>`; todas as imagens têm `alt` descritivo; badges de status sempre têm texto.

---

## 5. Responsividade

| Problema | Locais |
|---|---|
| Headings sem breakpoint mobile | 10 ocorrências: `Index.tsx` L81/114/123, `NotFound.tsx` L18, `Doar.tsx` L86/167/200, `ComoFunciona.tsx` L99, `Perfil.tsx` L157, `Admin.tsx` L169 |
| `grid-cols-2` fixo no mobile | `Admin.tsx` L173; `ConsumerDashboard.tsx` L58 |
| Larguras mínimas fixas | `Admin.tsx` L218 (`min-w-[160px]`); `AdminAuditPanel.tsx` L62 (`min-w-[200px]`) |
| Tabs aninhadas + filtros densos | `Admin.tsx` L207–265 |
| Form de envio inline no card | `DonorRequestCard.tsx` L376–441 |

---

## 6. Empty states duplicados

**11 implementações ad-hoc** do mesmo padrão (ícone + texto + CTA opcional), nenhuma reutilizável:

`Solicitar.tsx` L185/L195 · `MinhasSolicitacoes.tsx` L115 · `Admin.tsx` L119/L277 ·
`Doar.tsx` L118 · `DonorRequestsList.tsx` L93/L116 · `AdminUsersPanel.tsx` L136 · `AdminAuditPanel.tsx` L90

---

## 7. Oportunidades de motion

Locais onde movimento comunicaria estado (hoje mudanças abruptas):

| Contexto | Oportunidade |
|---|---|
| Troca de status da solicitação | Transição de badge + reordenação da lista |
| Cards entrando após fetch | Fade + translateY 6px, stagger sutil |
| Abas Admin / Doar | Continuidade entre painéis |
| Diálogos de cancelamento | Entrada/saída assimétrica (saída mais rápida) |
| Busca de livros | Resultados aparecendo progressivamente |
| Busca de CEP preenchendo campos | Confirmação visual do autofill |
| Bloqueio/desbloqueio de conta | Feedback otimista |
| Hover em cards | Elevação sutil (hoje `hover:shadow-lg` = salto forte) |

---

## 8. Oportunidades de lazy loading

- 10 rotas eager em `App.tsx` → `React.lazy` + `Suspense` com skeleton
- Painéis Admin (`AdminUsersPanel`, `AdminAuditPanel`) só usados dentro de abas → lazy por aba
- Imagem hero → formato moderno + `loading="lazy"` abaixo da dobra + dimensões explícitas
- `recharts` (pesado) — se for usado em gráficos futuros, importar sob demanda

---

## 9. Nota sobre referências externas citadas

| Referência | Situação verificada |
|---|---|
| `github.com/kylezantos/design-principles` | **HTTP 404** — repositório não acessível |
| GRAPHIFY | Não presente no projeto nem nas dependências |

Nenhum dos dois pôde ser consultado. O motion system será derivado das **especificações
detalhadas no próprio briefing** (durations 100–500ms por categoria, easing assimétrico,
entrada opacity+translateY 6px, saída mais rápida) combinadas com os princípios do
Apple Human Interface Guidelines. Se você tiver o link correto ou o pacote, incorporo antes do Bloco 5.0.

### Fonte Inter — decisão pendente

Duas opções, ambas válidas:

| Opção | Prós | Contras |
|---|---|---|
| **A. `@fontsource-variable/inter`** (nova dep, ~100 kB) | Self-hosted, sem request externo, sem FOUT de terceiro, funciona offline | +1 dependência |
| **B. Google Fonts com `preconnect`** | Zero dependência | Request externo, dependência de CDN, privacidade/LGPD |

**Recomendação:** Opção A. O projeto já tem Poppins via `@import` sem `preconnect` — o pior dos dois mundos.
Self-hosting elimina o render-block e é mais coerente com LGPD (§33 da regra mestra).

Em macOS/iOS o stack `-apple-system` entrega SF Pro nativamente antes de qualquer download.

---

## 10. Resumo executivo

| Categoria | Achados |
|---|---|
| Bugs reais | 2 (`transition-smooth` no-op; dark mode com identidade invertida) |
| Bloqueadores de percepção de velocidade | 4 loaders full-screen, 0 skeletons |
| Layout shift | 7 botões + 5 imagens sem dimensões |
| Feedback ausente | 15 erros só-toast, 0 retry, 1 erro silencioso |
| Duplicação | 11 empty states, 2 sistemas de toast, 9 variantes de botão |
| Acessibilidade | 9 categorias de problema |
| Responsividade | 5 categorias de problema |
| Performance | Hero 1,8 MB, bundle 714 kB sem splitting |

**Nada disso exige reescrever a lógica de negócio.** Todas as correções são de camada de
apresentação, tokens e composição de componentes.
