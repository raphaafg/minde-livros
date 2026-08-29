# Planejamento — Fase 5 (UI/UX & aparência)

**Data:** 29/08/2026  
**Status:** Planejamento aprovado em conversa — aguardando referências visuais do usuário  
**Pré-requisito:** Fase 4 validada (Parte F, 29/08/2026)

---

## Objetivo

Melhorar **bastante a aparência** e a experiência de uso da plataforma inteira, mantendo shadcn/ui + Tailwind.

Tom alvo: **moderno e leve** — muito espaço em branco, minimalista, startup educacional, acolhedor (emojis mantidos).

---

## Fora de escopo (confirmado)

| Item | Motivo |
|---|---|
| Google Places | ViaCEP only (Fase 4) |
| Comprovante de residência / CPF | Não agora |
| Novo design system | Evoluir tokens atuais |
| Open Library, RN05 automático | Futuro |

---

## Decisões de produto (29/08/2026)

| Tema | Decisão |
|---|---|
| **Tom visual** | Moderno, leve, minimalista |
| **Escopo** | **Todas** as páginas (Home → Admin) |
| **Hero Home** | Nova imagem gerada por IA — pessoas + livros, organizada, minimalista, agradável |
| **Emojis** | Manter (personalidade acolhedora) |
| **Stats Home** | Dados **reais** do banco |
| **Métricas exibidas** | Total solicitações, consumidores, doadores |
| **Modo escuro** | Sim, toggle no header |
| **Padrão tema** | Seguir `prefers-color-scheme` do sistema |
| **Animações** | Sutis (hover, transições, fade-in leve) |
| **Navegação** | Links conforme **papel** (visitante / consumidor / doador / admin) |
| **Auth** | Minimalista — form central, sem imagem lateral |
| **Cards solicitação** | Manter layout vertical; refinar tipografia, espaçamento, cores |
| **Ordem de entrega** | **Home primeiro** (impacto imediato), depois shell e demais |
| **Referências** | Usuário enviará links/screenshots depois |
| **Tipografia** | SF Pro / San Francisco |

### Nota — SF Pro na web

SF Pro é fonte proprietária Apple. Estratégia proposta:

```css
font-family: -apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text",
  "Segoe UI", Inter, system-ui, sans-serif;
```

- macOS/iOS: SF Pro nativa via system stack
- Windows/Linux: fallback **Inter** (Google Fonts, open source, visual próximo)
- Não hospedar arquivos SF Pro sem licença

---

## Estado atual (baseline)

### Design system (`src/index.css`)

- Poppins (será substituída/evoluída)
- Azul #4A90E2, verde #3BB273, amarelo #FFD166
- Hero gradient, sombras soft

### Dívidas técnicas incluídas na Fase 5

| ID | Item |
|---|---|
| UX-01 | `onKeyPress` → `onKeyDown` + `<form>` em Solicitar |
| UX-03 | Estados de erro visuais padronizados |
| RNF02 | Acessibilidade revisada |
| NEW | RPC pública de stats para Home (hoje só `obter_estatisticas_admin`) |

---

## Blocos de entrega

Ordem aprovada: **Home → Shell → Core → Restante**

### Bloco 5.1 — Home (prioridade 1)

**Objetivo:** primeira impressão “uau”, moderna e minimalista.

1. Gerar/selecionar imagem hero IA (pessoas + livros, estilo flat/3D soft)
2. Redesenhar hero: tipografia escala, whitespace, CTAs
3. Seção “3 passos” refinada
4. Stats reais via nova RPC `obter_estatisticas_publicas()` (sem auth admin)
5. Animações sutis (fade-in seções)

**Arquivos:** `Index.tsx`, `src/assets/`, migration RPC stats, `src/services/stats.ts`

---

### Bloco 5.2 — Shell global (tokens + nav + dark)

**Objetivo:** base visual consistente para todas as páginas.

1. Atualizar `index.css` — tokens, tipografia SF stack, dark mode refinado
2. Header: nav por papel; toggle tema claro/escuro/sistema
3. Footer institucional enriquecido
4. Componentes: `PageHeader`, `Section`, `EmptyState`, `ErrorState`

**Arquivos:** `index.css`, `Header.tsx`, `Footer.tsx`, novos em `components/layout/`

---

### Bloco 5.3 — Auth minimalista

1. Layout central card/form
2. Visual alinhado aos tokens novos
3. Estados loading/erro

**Arquivos:** `Auth.tsx`

---

### Bloco 5.4 — Fluxos core (Solicitar + Doar)

1. UX-01: busca em `<form>` + `onKeyDown`
2. Resultados de livro com cards preview melhorados
3. Abas Doar mais legíveis; filtros visuais
4. Empty states ilustrados

**Arquivos:** `Solicitar.tsx`, `Doar.tsx`, componentes de busca

---

### Bloco 5.5 — Cards de solicitação

1. Refinar `ConsumerRequestCard` + `DonorRequestCard`
2. Status badge + hierarquia visual
3. Timeline consumidor (opcional leve, sem stepper pesado)

**Arquivos:** cards + `RequestStatusBadge.tsx`

---

### Bloco 5.6 — Perfil + Minhas Solicitações

1. Form endereço ViaCEP mais guiado (steps visuais)
2. Dashboard consumidor com cards métricas alinhados ao RF10
3. RN04 banner mais claro

**Arquivos:** `Perfil.tsx`, `MinhasSolicitacoes.tsx`, `ConsumerDashboard.tsx`

---

### Bloco 5.7 — Institucional (Como Funciona + Contato)

1. Layout consistente com Home
2. Contato com feedback visual

**Arquivos:** `ComoFunciona.tsx`, `Contato.tsx`

---

### Bloco 5.8 — Admin (polish leve)

1. Densidade reduzida; tabelas/cards mais legíveis
2. Sem mudar funcionalidade

**Arquivos:** `Admin.tsx`, painéis admin

---

### Bloco 5.9 — Acessibilidade + validação

1. UX-03 error states em todas as páginas async
2. Lighthouse/axe nas páginas principais
3. Mobile pass página a página
4. Documentação Parte G

---

## Backend necessário (Fase 5)

### `obter_estatisticas_publicas()`

Retorno sugerido (sem dados sensíveis):

```json
{
  "total_solicitacoes": 42,
  "total_consumidores": 18,
  "total_doadores": 12
}
```

- `SECURITY DEFINER`, sem exigir admin
- Apenas agregados — sem PII
- Reutiliza lógica de `obter_estatisticas_admin()` parcialmente

---

## Critério “Fase 5 concluída”

- [ ] Home redesenhada com imagem IA + stats reais
- [ ] Dark mode funcional (prefers-color-scheme + toggle)
- [ ] Nav por papel em todas as viewport
- [ ] Todas as páginas com visual consistente
- [ ] Cards refinados; Auth minimalista
- [ ] UX-01, UX-03 resolvidos
- [ ] Acessibilidade revisada
- [ ] Parte G documentada

---

## Próximos passos imediatos

1. **Usuário:** enviar referências visuais (links/screenshots)
2. **Implementar Bloco 5.1:** hero + stats reais + polish Home
3. Commit docs Parte F (se ainda não commitado)
4. Iterar bloco a bloco com validação visual

---

## Rastreabilidade

| Requisito | Fase 5 |
|---|---|
| RNF02 | Acessibilidade + responsivo |
| RF10 (extensão) | Stats públicas na Home |
| NEW RF-UI | Polish visual plataforma |
| UX-01, UX-03 | Correções |
