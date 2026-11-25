# Fase 5 — UI/UX (Blocos 5.0–5.9)

**Data:** 29/08/2026  
**Diagnóstico:** [`AUDITORIA-UI-UX-FASE-5.md`](AUDITORIA-UI-UX-FASE-5.md)  
**Plano:** [`PLANEJAMENTO-FASE-5-UI-UX.md`](PLANEJAMENTO-FASE-5-UI-UX.md)

Nenhuma RPC, RLS ou RN de negócio foi alterada nesta fase, com uma exceção pontual **entre** 5.4 e 5.5: o furo de autorização que permitia doador solicitar (ver [`FASE-5-PAPEL-USUARIO.md`](FASE-5-PAPEL-USUARIO.md)).

---

## O que entrou, por bloco

| Bloco | Entrega |
|---|---|
| 5.0 | Tokens, Inter self-hosted, paleta escura da marca, motion |
| 5.1 | Botões, campos, dialog/sheet, EmptyState / ErrorState / StatCard |
| 5.2 | ThemeProvider + toggle, nav por papel, Sheet no mobile |
| 5.3 | Home redesenhada; RPC `obter_estatisticas_publicas()`; hero WebP 47 kB |
| 5.4 | Sonner único, skeletons, fim dos loaders full-screen |
| 5.5 | Forms com submit real, erros sem salto, labels |
| 5.6 | BookCover, hierarquia dos cards, hover sutil, stagger |
| 5.7 | PageHeader; heros azuis removidos; páginas no ritmo da Home |
| 5.8 | Rotas lazy (Home eager); painéis Admin por aba; chunk 746→348 kB |
| 5.9 | Skip de teclado, scroll no topo, Auth alinhada, foco Fechar, Parte G |

---

## Migrations desta fase (aplicar no Supabase)

Já aplicadas pelo time, registradas aqui por rastreio:

| Arquivo | Função |
|---|---|
| `20260829200000_fase5_estatisticas_publicas.sql` | RPC pública de contagens (Home) |
| `20260829210000_fase5_papel_consumidor_doador.sql` | INSERT só consumidor; `tipo_usuario` congelado |

---

## Fora de escopo (deliberado)

- Optimistic UI ao bloquear conta — mutação irreversível com auditoria
- Open Library
- Conta com dois papéis ao mesmo tempo
- Backend de contato (continua `mailto:`)
