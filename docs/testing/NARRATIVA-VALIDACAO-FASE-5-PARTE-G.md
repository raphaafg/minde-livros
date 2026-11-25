# Parte G — Validação Fase 5 (UI/UX)

**Documento autossuficiente** — roteiro visual e de teclado. Sem SQL.

| Referência | Uso |
|---|---|
| **Este arquivo** | Roteiro Parte G |
| [`../audit/FASE-5-CORRECOES.md`](../audit/FASE-5-CORRECOES.md) | O que foi implementado |
| [`../audit/PLANEJAMENTO-FASE-5-UI-UX.md`](../audit/PLANEJAMENTO-FASE-5-UI-UX.md) | Decisões e blocos |

---

## Pré-requisitos

- [ ] Fases 1–4 validadas (Partes C–F)
- [ ] Migrations Fase 5 aplicadas (`estatisticas_publicas`, `papel_consumidor_doador`)
- [ ] App local: `npm run dev` → `http://localhost:8080`

### Contas de teste (as mesmas da Parte F)

| Papel | Email | Senha |
|---|---|---|
| Consumidor | `teste.consumidor+minde@gmail.com` | `Teste123` |
| Doador | `teste.doador+minde@gmail.com` | `Teste123` |
| Admin | `teste.admin+minde@gmail.com` | `Adm!n1` |

---

## G1 — Home e tema

1. Abrir `/` deslogado. O hero é tipografia + imagem, **não** faixa azul.
2. Números de impacto: reais, skeletons enquanto carregam, ou a seção some se a RPC falhar. Três zeros viram convite, não “0 / 0 / 0”.
3. Alternar Claro / Escuro / Sistema no header. A troca é instantânea. Primary continua azul da marca no escuro.
4. Reduzir movimento no SO: animações somem; o spinner ainda gira.

## G2 — Navegação por papel

1. Visitante: Home, Como funciona, Solicitar, Doar, Contato. Sem “Minhas solicitações”.
2. Consumidor: Solicitar + Minhas solicitações. Sem Doar na barra.
3. Doador: Doar. Sem Solicitar nem Minhas solicitações.
4. Menu mobile: Sheet (ESC fecha, foco preso).

## G3 — Páginas internas

1. `/como-funciona`, `/doar` (deslogado), `/contato`, `/solicitar`, `/minhas-solicitacoes`, `/perfil`, `/admin`: mesmo `PageHeader` (sem faixa azul, sem ícone gigante).
2. Doador logado em `/doar`: **não** vê o bloco “Por que doar”.
3. Consumidor em `/doar`: empty state para solicitar, não formulário de doador.
4. `/pagina-que-nao-existe`: 404 com header/footer. Console limpo.

## G4 — Teclado e foco

1. Tab a partir do topo: primeiro foco é **Ir para o conteúdo**. Enter salta o header.
2. Fechar dialog (solicitar livro) e Sheet (menu): o X diz “Fechar”; o anel aparece no teclado, não no clique.
3. Auth: Tab percorre campos; tipo de usuário tem `aria-labelledby`.

## G5 — Performance percebida

1. Home carrega na hora (rota eager).
2. Navegar Home → Como funciona: fallback com header + esqueleto, depois a página. A barra não some.
3. `/auth`: fallback sem header (card skeleton).
4. Admin → aba Usuários, depois Auditoria: cada uma carrega na primeira visita.

## G6 — Formulários e estados

1. Contato: submit sem nome/e-mail/mensagem mostra erro **sem** a página pular. Envio válido abre `mailto:`.
2. Perfil: validar CEP; salvar desabilitado até o CEP validado. Erros ocupam `min-h-5`.
3. Solicitar: busca é `<form>`. Lista usa capas do mesmo tamanho mesmo sem thumbnail.
4. Lista vazia ≠ erro de rede. Retry no ErrorState.

---

## Resultado

Preencher após o passeio:

| # | Ok? | Nota |
|---|---|---|
| G1 | | |
| G2 | | |
| G3 | | |
| G4 | | |
| G5 | | |
| G6 | | |
