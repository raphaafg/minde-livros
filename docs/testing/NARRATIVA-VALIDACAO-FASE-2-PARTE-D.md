# Parte D — Validação Fase 2 (fluxo completo)

**Documento autossuficiente** — contém helper, chave anon, scripts de teste e SQL para obter IDs.

| Referência | Uso |
|---|---|
| **Este arquivo** | Roteiro + scripts (comece aqui) |
| [`../audit/FASE-2-CORRECOES.md`](../audit/FASE-2-CORRECOES.md) | O que foi implementado |
| SQL Kit (reset RN01 + pedidos) | [`sql-kit-parte-d.sql`](sql-kit-parte-d.sql) |

---

## Caminhos e URLs

| O quê | Onde |
|---|---|
| App local | `http://localhost:8080` (`npm run dev`) |
| Solicitar livro | `http://localhost:8080/solicitar` |
| Minhas solicitações | `http://localhost:8080/minhas-solicitacoes` |
| Área do doador | `http://localhost:8080/doar` |
| Login | `http://localhost:8080/auth` |
| SQL Editor Supabase | [Dashboard → SQL Editor](https://supabase.com/dashboard/project/idzgjclqlrcascegdxyl/sql/new) |
| Edge Functions | [Dashboard → Edge Functions](https://supabase.com/dashboard/project/idzgjclqlrcascegdxyl/functions) |
| Chave anon (fonte) | `src/integrations/supabase/client.ts` |
| Projeto | `idzgjclqlrcascegdxyl` |

> **Nota:** o ambiente de preview local pode estar desatualizado após mudanças. Validar sempre com `npm run dev`.

---

## Pré-requisitos

- [x] Migration `20260829150000_fase2_fluxo_solicitacoes.sql` aplicada
- [x] Edge Function `search-books` deployada + secret `GOOGLE_BOOKS_API_KEY`
- [x] App local rodando

### Contas de teste

| Papel | Email | Senha |
|---|---|---|
| Consumidor | `teste.consumidor+minde@gmail.com` | `Teste123` |
| Doador | `teste.doador+minde@gmail.com` | `Teste123` |

---

## SQL — obter IDs (SQL Editor)

Execute no **Supabase Dashboard → SQL Editor** antes dos testes via console.

### Usuários de teste (`user_id`)

```sql
select user_id, email, tipo_usuario, nome_completo
from public.profiles
where email in (
  'teste.consumidor+minde@gmail.com',
  'teste.doador+minde@gmail.com'
)
order by email;
```

Anote:

| Variável | Email |
|---|---|
| `CONSUMIDOR_UID` | `teste.consumidor+minde@gmail.com` |
| `DOADOR_UID` | `teste.doador+minde@gmail.com` |

### Solicitações de teste (`id`)

```sql
select
  s.id,
  s.status,
  s.livro_titulo,
  s.doador_id,
  s.consumidor_id,
  s.codigo_rastreio,
  s.created_at,
  p.email as consumidor_email
from public.solicitacoes s
join public.profiles p on p.user_id = s.consumidor_id
where p.email like '%teste.%minde@gmail.com'
   or s.google_books_id like 'teste-%'
order by s.created_at desc;
```

Anote o `id` da solicitação em uso como **`SOLICITACAO_ID`**.

> UUIDs no console **sem** `< >`. Ex.: `'a1b2c3d4-...'`, não `'<a1b2c3d4-...>'`.

### Solicitação específica por título

```sql
select id, status, livro_titulo, doador_id, consumidor_id
from public.solicitacoes
where livro_titulo ilike '%mogli%'
order by created_at desc
limit 5;
```

### Verificar funções Fase 2 no banco

```sql
select proname
from pg_proc
where pronamespace = 'public'::regnamespace
  and proname in (
    'registrar_compra',
    'registrar_envio',
    'confirmar_recebimento',
    'registrar_avaliacao',
    'obter_dados_entrega',
    'validar_codigo_rastreio',
    'aceitar_solicitacao',
    'cancelar_solicitacao'
  )
order by proname;
```

**Esperado:** 8 funções listadas.

### CHECK de status (pré-D1)

```sql
select conname, pg_get_constraintdef(oid)
from pg_constraint
where conrelid = 'public.solicitacoes'::regclass
  and conname = 'solicitacoes_status_check';
```

---

## Helper completo — cole no console do navegador

**Quando usar:** testes D2–D11 via API (DevTools → Console).

**Pré:** app aberta em `http://localhost:8080` e **logado** com a conta do teste (consumidor ou doador).

```js
// --- 1. Sessao do usuario logado -----------------------------------------
const authKey = Object.keys(localStorage).find(k => /^sb-.*-auth-token$/.test(k));
if (!authKey) throw new Error('Faca login na app antes de colar o helper.');
let raw = localStorage.getItem(authKey);
if (raw.startsWith('base64-')) raw = atob(raw.slice(7));
const sess = JSON.parse(raw);

window.TOKEN = sess.access_token;
window.UID   = sess.user.id;
window.URL_  = 'https://idzgjclqlrcascegdxyl.supabase.co/rest/v1';
window.RPC_  = 'https://idzgjclqlrcascegdxyl.supabase.co/rest/v1/rpc';

// Chave anon - src/integrations/supabase/client.ts
window.ANON  = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlkemdqY2xxbHJjYXNjZWdkeHlsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTczMzkyNDUsImV4cCI6MjA3MjkxNTI0NX0.P89dxc3eDdU4hHAGNvTgGNoxGVPr1sphSaNC-1iz2pA';

// --- 2. REST generico ------------------------------------------------------
window.api = async (path, method = 'GET', body) => {
  const r = await fetch(`${URL_}${path}`, {
    method,
    headers: {
      apikey: ANON,
      Authorization: `Bearer ${TOKEN}`,
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
    },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await r.json().catch(() => null);
  console.log(`HTTP ${r.status}`, data);
  return { status: r.status, data };
};

// --- 3. RPC (Fase 1 + Fase 2) --------------------------------------------
window.rpc = async (fn, body = {}) => {
  const r = await fetch(`${RPC_}/${fn}`, {
    method: 'POST',
    headers: {
      apikey: ANON,
      Authorization: `Bearer ${TOKEN}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });
  const data = await r.json().catch(() => null);
  console.log(`RPC ${fn} -> HTTP ${r.status}`, data);
  return { status: r.status, data };
};

// --- 4. Solicitacao em teste (atualize se mudar) -------------------------
window.SOLICITACAO_ID = 'cbf5d2e6-b7f5-4d47-a89c-efeb2afb57f7';

console.log('Helper Fase 2 pronto.');
console.log('UID =', UID);
console.log('SOLICITACAO_ID =', SOLICITACAO_ID);
```

**Como ler resultados:**

| Saída | Significado |
|---|---|
| `HTTP 200` + objeto | Sucesso |
| `HTTP 200` + `[]` | RLS bloqueou (zero linhas) |
| `HTTP 401` / `403` | Sessão expirada ou sem permissão |
| Objeto com `message` | Erro de negócio (ex.: transição inválida) — **esperado** em testes negativos |

---

## Limite mensal estourado (RN01)

Depois do D12 manual, o consumidor de teste provavelmente tem solicitação **`entregue`** no mês — RN01 só ignora `cancelada`.

**Arquivo pronto:** [`sql-kit-parte-d.sql`](sql-kit-parte-d.sql)

**Atalho — liberar e criar pedido genérico (SQL Editor):**

```sql
-- 1. Cancelar pedidos do mês (libera RN01)
update public.solicitacoes
   set status = 'cancelada'
 where consumidor_id = (
   select user_id from public.profiles
   where email = 'teste.consumidor+minde@gmail.com'
 )
   and status != 'cancelada'
   and date_trunc('month', created_at) = date_trunc('month', now());

-- 2. Inserir pedido genérico pendente
insert into public.solicitacoes (
  consumidor_id, google_books_id, livro_titulo, livro_autor,
  livro_isbn, justificativa, status
) values (
  (select user_id from public.profiles where email = 'teste.consumidor+minde@gmail.com'),
  'teste-parte-d-generico',
  'Livro Genérico — Parte D',
  'Autor Teste',
  '9780000000999',
  'Pedido genérico para validação.',
  'pendente'
)
returning id, status, livro_titulo;
```

> **Bypass do trigger** (só emergência): desabilitar `check_monthly_limit_trigger` — ver seção 1 opção C no sql-kit.

---

## Automação dos testes

**Não é possível rodar tudo de forma totalmente automatizada** porque:

- Os RPCs exigem JWT de usuário (`auth.uid()`) — os testes requerem sessão autenticada de usuário real
- Não há `service_role` no repositório (correto por segurança)
- Não existe suite de testes automatizada no projeto ainda

**Alternativas disponíveis:**

| Método | O que cobre |
|---|---|
| **D12 + D13 na UI** (já feito) | Fluxo feliz ✅ |
| **Console + helper** (este doc) | D2–D11 via browser |
| **SQL Editor + sql-kit** | Reset RN01, INSERT, RPCs com `set_config` |
| **Futuro** | Vitest + Supabase local ou CI com secrets |

A equipe executa os testes manualmente e registra os resultados neste documento.


---

```text
D0    Preparar solicitação
D12   UI ponta a ponta (fluxo feliz)     ← já validado nos seus prints
D13   Busca Google Books
D11   RN06 — cancelar em comprada (recomendado)
D1–D10  Segurança (opcional)
B8    Limpeza
```

---

## D0 — Preparar ambiente

### Opção A — UI (preferida)

1. Login consumidor → `/solicitar`
2. Busque `mogli` → solicite com justificativa
3. SQL para pegar o `id`:

```sql
select id, status, livro_titulo
from public.solicitacoes
where consumidor_id = (
  select user_id from public.profiles
  where email = 'teste.consumidor+minde@gmail.com'
)
order by created_at desc
limit 1;
```

### Opção B — INSERT SQL (se busca falhar)

```sql
-- Passo 1: pegar user_id do consumidor
select user_id from public.profiles
where email = 'teste.consumidor+minde@gmail.com';

-- Passo 2: inserir (substitua UUID_DO_CONSUMIDOR)
insert into public.solicitacoes (
  consumidor_id, google_books_id, livro_titulo, livro_autor,
  livro_isbn, justificativa, status
) values (
  'UUID_DO_CONSUMIDOR',
  'teste-parte-d',
  'Livro Parte D — teste fluxo',
  'Autor Teste',
  '9780000000000',
  'Solicitação para validação Fase 2.',
  'pendente'
)
returning id, status, livro_titulo;
```

**Checklist D0:**

- [ ] 1 solicitação `pendente` do consumidor de teste
- [ ] `SOLICITACAO_ID` anotado

---

## D12 — UI ponta a ponta ⭐

App: `http://localhost:8080`

| # | Ator | Rota | Ação | Status |
|---|---|---|---|---|
| 1 | Consumidor | `/solicitar` | Criar solicitação | `pendente` |
| 2 | Doador | `/doar` → Disponíveis | Aceitar Doação | `aceita` |
| 3 | Doador | `/doar` → Minhas Doações | Ver dados de entrega | bloco visível |
| 4 | Doador | mesmo card | Registrar compra | `comprada` |
| 5 | Doador | mesmo card | Registrar envio | `enviada` |
| 6 | Consumidor | `/minhas-solicitacoes` | Ver rastreio | link visível |
| 7 | Consumidor | mesmo card | Confirmar recebimento | `entregue` |
| 8 | Consumidor | mesmo card | Avaliar doador | salvo |
| 9 | Doador | `/doar` → Minhas Doações | Avaliar consumidor | salvo |

**Rastreio válido (passo 5):** `AA123456785BR`

**Confirmar no SQL após D12:**

```sql
select id, status, codigo_rastreio,
       data_compra, data_envio, data_entrega,
       avaliacao_consumidor, comentario_consumidor,
       avaliacao_doador, comentario_doador
from public.solicitacoes
where id = 'SOLICITACAO_ID';
```

---

## D13 — Busca Google Books

1. Consumidor → `/solicitar`
2. Busque `mogli` ou `dom casmurro`
3. **Esperado:** grid de livros (não "Erro ao buscar livros")

**Teste Edge Function direto (console, logado ou não):**

```js
const r = await fetch('https://idzgjclqlrcascegdxyl.supabase.co/functions/v1/search-books', {
  method: 'POST',
  headers: {
    apikey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlkemdqY2xxbHJjYXNjZWdkeHlsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTczMzkyNDUsImV4cCI6MjA3MjkxNTI0NX0.P89dxc3eDdU4hHAGNvTgGNoxGVPr1sphSaNC-1iz2pA',
    Authorization: 'Bearer ' + (window.TOKEN ?? 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlkemdqY2xxbHJjYXNjZWdkeHlsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTczMzkyNDUsImV4cCI6MjA3MjkxNTI0NX0.P89dxc3eDdU4hHAGNvTgGNoxGVPr1sphSaNC-1iz2pA'),
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({ query: 'mogli' }),
});
console.log(await r.json());
```

---

## D2 — registrar_compra

**Pré:** `status = aceita`. **Login:** doador. Helper colado + `SOLICITACAO_ID` definido.

```js
await rpc('registrar_compra', { p_solicitacao_id: SOLICITACAO_ID });
```

| Esperado |
|---|
| `HTTP 200`, `status: 'comprada'`, `data_compra` preenchida |

---

## D3 — registrar_envio sem rastreio

**Pré:** `status = comprada`.

```js
await rpc('registrar_envio', {
  p_solicitacao_id: SOLICITACAO_ID,
  p_codigo_rastreio: '',
});
```

| Esperado |
|---|
| Erro — "Informe o código de rastreio" |

---

## D4 — registrar_envio S10 inválido

**Pré:** `status = comprada`.

```js
await rpc('registrar_envio', {
  p_solicitacao_id: SOLICITACAO_ID,
  p_codigo_rastreio: 'AA123456789BR',
});
```

| Esperado |
|---|
| Erro — dígito verificador incorreto |

---

## D5 — registrar_envio válido

**Pré:** `status = comprada`.

```js
await rpc('registrar_envio', {
  p_solicitacao_id: SOLICITACAO_ID,
  p_codigo_rastreio: 'AA123456785BR',
});
```

| Esperado |
|---|
| `status: 'enviada'`, `codigo_rastreio: 'AA123456785BR'` |

---

## D6 — confirmar_recebimento (consumidor)

**Pré:** `status = enviada`. **Login:** consumidor.

```js
await rpc('confirmar_recebimento', { p_solicitacao_id: SOLICITACAO_ID });
```

| Esperado |
|---|
| `status: 'entregue'`, `data_entrega` preenchida |

---

## D7 — confirmar_recebimento (doador)

**Pré:** outra solicitação em `enviada` (crie via D0 ou reverta só em teste). **Login:** doador.

```js
await rpc('confirmar_recebimento', { p_solicitacao_id: SOLICITACAO_ID });
```

| Esperado |
|---|
| Erro — "Apenas o consumidor pode confirmar o recebimento" |

**SQL — criar 2ª solicitação só para D7/D9/D11 (opcional):**

```sql
insert into public.solicitacoes (
  consumidor_id, google_books_id, livro_titulo, livro_autor,
  livro_isbn, justificativa, status, doador_id, codigo_rastreio, data_compra, data_envio
) values (
  (select user_id from public.profiles where email = 'teste.consumidor+minde@gmail.com'),
  'teste-parte-d-neg',
  'Livro Parte D — testes negativos',
  'Autor Teste',
  '9780000000001',
  'Solicitação auxiliar para D7/D9/D11.',
  'enviada',
  (select user_id from public.profiles where email = 'teste.doador+minde@gmail.com'),
  'AA123456785BR',
  now(), now()
)
returning id, status;
```

---

## D8 — obter_dados_entrega (doador)

**Pré:** `status` em `aceita`, `comprada`, `enviada` ou `entregue`. **Login:** doador designado.

```js
await rpc('obter_dados_entrega', { p_solicitacao_id: SOLICITACAO_ID });
```

| Esperado |
|---|
| JSON: `{ nome_completo, telefone, endereco }` |

---

## D9 — obter_dados_entrega (terceiro)

**Pré:** solicitação aceita por **outro** doador. **Login:** consumidor (não é o doador da solicitação).

Use a solicitação Mogli já `entregue` (doador designado ≠ consumidor tentando como terceiro):

```js
// Logado como consumidor — tentar ver entrega de solicitação
// onde você NÃO é consumidor nem doador (use id de solicitação alheia se existir)
await rpc('obter_dados_entrega', { p_solicitacao_id: SOLICITACAO_ID });
```

Alternativa: logado como consumidor, use `SOLICITACAO_ID` de solicitação de **outro** consumidor (se existir no banco).

| Esperado |
|---|
| Erro 42501 — sem permissão |

---

## D10 — avaliação duplicada

**Pré:** `status = entregue` já avaliada. **Login:** consumidor (ou doador, conforme quem já avaliou).

```js
await rpc('registrar_avaliacao', {
  p_solicitacao_id: SOLICITACAO_ID,
  p_nota: 5,
  p_comentario: 'segunda tentativa',
});
```

| Esperado |
|---|
| Erro — "Você já avaliou esta doação" |

---

## D11 — RN06: consumidor não cancela em comprada

**Pré:** solicitação em `comprada`. **Login:** consumidor.

**SQL — preparar solicitação em comprada (se só tiver entregue):**

```sql
insert into public.solicitacoes (
  consumidor_id, google_books_id, livro_titulo, livro_autor,
  livro_isbn, justificativa, status, doador_id, data_compra
) values (
  (select user_id from public.profiles where email = 'teste.consumidor+minde@gmail.com'),
  'teste-parte-d-d11',
  'Livro Parte D — teste D11',
  'Autor Teste',
  '9780000000002',
  'Teste RN06 pós-compra.',
  'comprada',
  (select user_id from public.profiles where email = 'teste.doador+minde@gmail.com'),
  now()
)
returning id, status;
```

```js
await rpc('cancelar_solicitacao', { p_solicitacao_id: SOLICITACAO_ID });
```

| Esperado |
|---|
| Erro — consumidor não pode cancelar após compra |

---

## D1 — CHECK status inválido (SQL Editor)

```sql
update public.solicitacoes
set status = 'invalido'
where google_books_id = 'teste-parte-d-d11'
limit 1;
```

| Esperado |
|---|
| Erro: `violates check constraint "solicitacoes_status_check"` |

---

## Scripts Fase 1 (referência rápida)

Ainda úteis na Parte D:

```js
// Aceitar (doador, status pendente)
await rpc('aceitar_solicitacao', { p_solicitacao_id: SOLICITACAO_ID });

// Cancelar (consumidor pendente, ou aceita+RN06, ou admin)
await rpc('cancelar_solicitacao', { p_solicitacao_id: SOLICITACAO_ID });
```

---

## B8 — Limpeza

```sql
delete from public.solicitacoes
where consumidor_id in (
  select user_id from public.profiles
  where email in (
    'teste.consumidor+minde@gmail.com',
    'teste.doador+minde@gmail.com'
  )
);
```

Confirme:

```sql
select count(*) as restantes
from public.solicitacoes s
join public.profiles p on p.user_id = s.consumidor_id
where p.email like '%teste.%minde@gmail.com';
-- esperado: 0
```

Contas Auth **mantidas**.

---

## Registro de resultados

Copie para `docs/testing/resultados-parte-d-2026-08-29.md`:

| Teste | Data | Resultado | Observação |
|---|---|---|---|
| D12 | 29/08/2026 | **OK** | Fluxo Mogli ponta a ponta (prints) |
| D13 | 29/08/2026 | **OK** | Lista em `npm run dev` |
| D2 | 29/08/2026 | **OK** | `registrar_compra` via console |
| D5–D6, RF09 | 29/08/2026 | **OK** | Cobertos por D12 |
| D11 | 29/08/2026 | **OK** | `403` / `42501` em `comprada` |
| B8 | 29/08/2026 | **OK** | `count = 0` |

---

## Critério “Fase 2 validada”

- [x] D12 — UI ponta a ponta OK
- [x] D13 — Busca OK em `npm run dev`
- [x] D2 — `registrar_compra` OK (console)
- [x] D11 — RN06 em `comprada` bloqueada
- [x] B8 — limpeza (`0` solicitações de teste)

**Fase 2 encerrada (29/08/2026).** Ver [`resultados-parte-d-2026-08-29.md`](resultados-parte-d-2026-08-29.md).

Opcional não executado: D1, D3, D4, D7–D10.
